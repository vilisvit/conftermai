import Database from "better-sqlite3";
import {Context} from "../../contextHandler/context.js";
import {ContextDevice} from "../../contextHandler/contextDevice.js";
import {DeviceProfile} from "../../contextHandler/deviceProfile.js";
import {Chat} from "../../contextHandler/chat.js";
import {LLMMessage, UserMessage} from "../../contextHandler/chatMessage.js";
import {Solution} from "../../contextHandler/solution.js";
import {CommandSet} from "../../contextHandler/commandSet.js";
import {app, safeStorage} from "electron";
import fs from "node:fs";
import path from "node:path";

type DeviceProfileRow = {
    id: string;
    deviceName: string;
    descriptionForAi: string;
    vendor: DeviceVendor;
    host: string;
    username: string;
    password: string;
    port: number;
    allowLegacyAlgorithms: number;
    deleted: boolean;
};

type CommandSetRow = {
    id: string;
    orderNumber: number;
    chatMessageId: string;
    contextDeviceId: string;
    content: string;
    isAccepted: number;
};

type MessageRow = {
    id: string;
    orderNumber: number;
    content: string;
    type: "userMessage" | "LLMMessage";
    languageModel: LanguageModel | null;
};

type ContextDeviceRow = {
    id: string;
    terminalLog: string;
    deviceProfileId: string;
};

type ContextRow = {
    id: string;
    name: string;
    aiOverview: string;
    selectedLanguageModel: LanguageModel | null;
    selectedContextDeviceId: string | null;
};

const schemaSql = `
    CREATE TABLE IF NOT EXISTS api_keys
    (
        provider      TEXT PRIMARY KEY NOT NULL,
        encrypted_key BLOB             NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contexts
    (
        id                         TEXT PRIMARY KEY NOT NULL,
        context_name               TEXT             NOT NULL,
        ai_overview                TEXT             NOT NULL,
        selected_language_model    TEXT,
        selected_context_device_id TEXT,
        FOREIGN KEY
    (
        selected_context_device_id
        ) REFERENCES context_devices (id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS device_profiles
    (
        id                      TEXT PRIMARY KEY NOT NULL,
        device_name             TEXT             NOT NULL,
        description_for_ai TEXT NOT NULL,
        vendor                  TEXT             NOT NULL,
        host                    TEXT             NOT NULL,
        username                TEXT             NOT NULL,
        password                TEXT             NOT NULL,
        port                    INTEGER          NOT NULL,
        allow_legacy_algorithms BOOLEAN          NOT NULL CHECK (
            allow_legacy_algorithms IN (0, 1)),
        deleted                 BOOLEAN          NOT NULL
    );

    CREATE TABLE IF NOT EXISTS context_devices
    (
        id                TEXT PRIMARY KEY NOT NULL,
        device_profile_id TEXT             NOT NULL,
        context_id        TEXT             NOT NULL,
        terminal_log      TEXT             NOT NULL,
        FOREIGN KEY
            (
        device_profile_id
                ) REFERENCES device_profiles (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
        FOREIGN KEY
    (
        context_id
        ) REFERENCES contexts (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages
    (
        id           TEXT PRIMARY KEY NOT NULL,
        context_id   TEXT             NOT NULL,
        order_number INTEGER          NOT NULL,
        content      TEXT             NOT NULL,
        type         TEXT             NOT NULL CHECK (type IN ('userMessage', 'LLMMessage')),
        language_model TEXT,
        FOREIGN KEY (context_id) REFERENCES contexts (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
        CHECK ((type = 'userMessage' AND language_model IS NULL) OR (type = 'LLMMessage' AND language_model IS NOT NULL)
            ),
        UNIQUE (context_id, order_number)
    );

    CREATE TABLE IF NOT EXISTS command_sets
    (
        id                TEXT PRIMARY KEY NOT NULL,
        order_number      INTEGER          NOT NULL,
        chat_message_id   TEXT             NOT NULL,
        context_device_id TEXT             NOT NULL,
        content           TEXT             NOT NULL,
        is_accepted       INTEGER          NOT NULL CHECK (is_accepted IN (0, 1)),
        FOREIGN KEY (chat_message_id) REFERENCES chat_messages (id)
        ON UPDATE CASCADE
            ON DELETE CASCADE--,  -- In rare cases LLM might generate wrong id, and this should not affect persistence service
--         FOREIGN KEY(context_device_id) REFERENCES context_devices(id) 
--         ON UPDATE CASCADE
--         ON DELETE NO ACTION
        );

    CREATE INDEX IF NOT EXISTS idx_chat_messages_context_id
        ON chat_messages(context_id);

    CREATE INDEX IF NOT EXISTS idx_command_sets_chat_message_id
        ON command_sets(chat_message_id);

    CREATE INDEX IF NOT EXISTS idx_command_sets_context_device_id
        ON command_sets(context_device_id);

    CREATE INDEX IF NOT EXISTS idx_context_devices_context_id
        ON context_devices(context_id);

    CREATE INDEX IF NOT EXISTS idx_context_devices_device_profile_id
        ON context_devices(device_profile_id);
`;

class PersistenceService {
    private static instance: PersistenceService;
    private readonly db: Database.Database;

    private constructor() {
        const dbDir = path.join(app.getPath("userData"), "data");
        fs.mkdirSync(dbDir, {recursive: true});

        const dbPath = path.join(dbDir, "app.db");
        this.db = new Database(dbPath);
    }

    public static getInstance(): PersistenceService {
        if (!PersistenceService.instance) {
            PersistenceService.instance = new PersistenceService();
        }
        PersistenceService.instance.initDb();
        return PersistenceService.instance;
    }

    public initDb(): void {
        this.db.pragma("foreign_keys = ON");
        this.db.pragma("journal_mode = WAL");
        this.db.exec(schemaSql);
    }

    public loadContextOverviews(): Array<ContextOverviewDto> {
        const statement = this.db.prepare(`
            SELECT c.id           AS id,
                   c.context_name AS name,
                   c.ai_overview  AS aiOverview,
                   c.selected_context_device_id AS selectedDeviceId,
                   COUNT(cd.id)   AS attachedDeviceCount
            FROM contexts c
                     LEFT JOIN context_devices cd
                               ON cd.context_id = c.id
            GROUP BY c.id, c.context_name, c.ai_overview, c.selected_context_device_id
        `);

        return statement.all() as Array<ContextOverviewDto>;
    }

    public loadDeviceProfiles(): Array<DeviceProfile> {
        const statement = this.db.prepare<[], DeviceProfileRow>(`
            SELECT id                      AS id,
                   device_name             AS deviceName,
                   description_for_ai AS descriptionForAi,
                   vendor                  AS vendor,
                   host                    AS host,
                   username                AS username,
                   password                AS password,
                   port                    AS port,
                   allow_legacy_algorithms as allowLegacyAlgorithms,
                   deleted                 as deleted
            FROM device_profiles
        `);

        const deviceProfileRows = statement.all();
        const deviceProfiles = [];

        for (const row of deviceProfileRows) {
            const connectionConfig = {
                host: row.host,
                username: row.username,
                password: row.password,
                port: row.port,
                allowLegacyAlgorithms: row.allowLegacyAlgorithms === 1,
            }
            deviceProfiles.push(new DeviceProfile(row.deviceName, row.descriptionForAi, row.vendor, connectionConfig, row.deleted, row.id));
        }

        return deviceProfiles;
    }

    public loadContext(id: string, deviceProfiles: Array<DeviceProfile>): Context {
        const statement = this.db.prepare<[string], ContextRow>(`
            SELECT id                         AS id,
                   context_name               AS name,
                   ai_overview                AS aiOverview,
                   selected_language_model    AS selectedLanguageModel,
                   selected_context_device_id AS selectedContextDeviceId
            FROM contexts
            WHERE id = ?
        `);

        const row = statement.get(id);

        if (!row) {
            throw new Error(`Context with id "${id}" not found`);
        }

        const chat = this.loadChat(row.id, row.selectedLanguageModel);

        const context = new Context(
            row.name,
            row.id,
            row.aiOverview,
            chat,
            row.selectedContextDeviceId
        );

        context.setContextDevices(this.loadContextDevices(context, deviceProfiles));

        return context;
    }

    public async saveDeviceLog(contextDeviceId: string, newLog: string): Promise<void> {
        const statement = this.db.prepare<[string, string]>(`
            UPDATE context_devices
            SET terminal_log = ?
            WHERE id = ?
        `);

        const result = statement.run(newLog, contextDeviceId);

        if (result.changes === 0) {
            throw new Error(`Context device with id "${contextDeviceId}" not found`);
        }
    }

    public async saveContextMeta(context: Context): Promise<void> {
        const insertContextStatement = this.db.prepare(`
            INSERT INTO contexts (id,
                                  context_name,
                                  ai_overview,
                                  selected_language_model,
                                  selected_context_device_id)
            VALUES (?, ?, ?, ?, ?)
        `);

        const updateContextStatement = this.db.prepare(`
            UPDATE contexts
            SET context_name               = ?,
                ai_overview                = ?,
                selected_language_model    = ?,
                selected_context_device_id = ?
            WHERE id = ?
        `);

        const contextExistsStatement = this.db.prepare<[string], { count: number }>(`
            SELECT COUNT(*) AS count
            FROM contexts
            WHERE id = ?
        `);

        const contextId = context.getId();
        const selectedLanguageModel = context.getChat().getSelectedLanguageModel();
        const selectedContextDeviceId = context.getSelectedContextDeviceId();

        const exists = contextExistsStatement.get(contextId);

        if (exists && exists.count > 0) {
            updateContextStatement.run(
                context.getName(),
                context.getAiOverview(),
                selectedLanguageModel ?? null,
                selectedContextDeviceId ?? null,
                contextId
            );
        } else {
            insertContextStatement.run(
                contextId,
                context.getName(),
                context.getAiOverview(),
                selectedLanguageModel ?? null,
                selectedContextDeviceId ?? null
            );
        }
    }

    public async saveChatHistory(context: Context) {
        const deleteChatMessagesStatement = this.db.prepare<[string]>(`
            DELETE
            FROM chat_messages
            WHERE context_id = ?
        `);

        const insertChatMessageStatement = this.db.prepare(`
            INSERT INTO chat_messages (id,
                                       context_id,
                                       order_number,
                                       content,
                                       type,
                                       language_model)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const insertCommandSetStatement = this.db.prepare(`
            INSERT INTO command_sets (id,
                                      order_number,
                                      chat_message_id,
                                      context_device_id,
                                      content,
                                      is_accepted)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const tx = this.db.transaction(() => {
            const contextId = context.getId();
            const messages = context.getChat().getHistory();

            deleteChatMessagesStatement.run(contextId);

            for (let messageIndex = 0; messageIndex < messages.length; messageIndex++) {
                const message = messages[messageIndex];

                if (message instanceof UserMessage) {
                    insertChatMessageStatement.run(
                        message.getId(),
                        contextId,
                        messageIndex,
                        message.getText(),
                        "userMessage",
                        null
                    );
                    continue;
                }

                if (message instanceof LLMMessage) {
                    insertChatMessageStatement.run(
                        message.getId(),
                        contextId,
                        messageIndex,
                        message.getText(),
                        "LLMMessage",
                        message.getLanguageModel()
                    );

                    const commandSets = message.getSolution().getCommandSets();

                    for (let commandSetIndex = 0; commandSetIndex < commandSets.length; commandSetIndex++) {
                        const commandSet = commandSets[commandSetIndex];

                        insertCommandSetStatement.run(
                            commandSet.getId(),
                            commandSetIndex,
                            message.getId(),
                            commandSet.getContextDeviceId(),
                            commandSet.getText(),
                            commandSet.isAccepted() ? 1 : 0
                        );
                    }
                    continue;
                }

                throw new Error("Unknown chat message type");
            }
        });

        tx();
    }

    public async deleteContext(contextId: string): Promise<void> {
        const statement = this.db.prepare<[string]>(`
            DELETE
            FROM contexts
            WHERE id = ?
        `);

        const result = statement.run(contextId);

        if (result.changes === 0) {
            throw new Error(`Context with id "${contextId}" not found`);
        }
    }

    public async saveDeviceProfile(deviceProfile: DeviceProfile): Promise<void> {
        const id = deviceProfile.getId();

        const connectionConfig = deviceProfile.getConnectionConfig();

        const existsStatement = this.db.prepare<[string], { count: number }>(`
            SELECT COUNT(*) AS count
            FROM device_profiles
            WHERE id = ?
        `);

        const insertStatement = this.db.prepare(`
            INSERT INTO device_profiles (id,
                                         device_name,
                                         description_for_ai,
                                         vendor,
                                         host,
                                         username,
                                         password,
                                         port,
                                         allow_legacy_algorithms,
                                         deleted)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const updateStatement = this.db.prepare(`
            UPDATE device_profiles
            SET device_name             = ?,
                description_for_ai = ?,
                vendor                  = ?,
                host                    = ?,
                username                = ?,
                password                = ?,
                port                    = ?,
                allow_legacy_algorithms = ?,
                deleted                 = ?
            WHERE id = ?
        `);

        const exists = existsStatement.get(id);

        if (exists && exists.count > 0) {
            updateStatement.run(
                deviceProfile.getName(),
                deviceProfile.getDescription(),
                deviceProfile.getVendor(),
                connectionConfig.host,
                connectionConfig.username,
                connectionConfig.password,
                connectionConfig.port,
                connectionConfig.allowLegacyAlgorithms ? 1 : 0,
                deviceProfile.isDeleted() ? 1 : 0,
                id
            );
        } else {
            insertStatement.run(
                id,
                deviceProfile.getName(),
                deviceProfile.getDescription(),
                deviceProfile.getVendor(),
                connectionConfig.host,
                connectionConfig.username,
                connectionConfig.password,
                connectionConfig.port,
                connectionConfig.allowLegacyAlgorithms ? 1 : 0,
                deviceProfile.isDeleted() ? 1 : 0,
            );
        }
    }

    public async softDeleteDeviceProfile(deviceProfileId: string): Promise<void> {
        const statement = this.db.prepare<[string]>(`
            UPDATE device_profiles
            SET deleted = true
            WHERE id = ?
        `);

        statement.run(deviceProfileId);
    }

    public async saveNewContextDevices(context: Context, contextDevice: ContextDevice) {
        const statement = this.db.prepare(`
            INSERT INTO context_devices (id,
                                         device_profile_id,
                                         context_id,
                                         terminal_log)
            VALUES (?, ?, ?, ?)
        `);

        statement.run(
            contextDevice.getId(),
            contextDevice.getDeviceProfile().getId(),
            context.getId(),
            contextDevice.getTerminalLog()
        );
    }

    public async deleteContextDevice(contextDeviceId: string) {
        const statement = this.db.prepare<[string]>(`
            DELETE
            FROM context_devices
            WHERE id = ?
        `);

        const result = statement.run(contextDeviceId);

        if (result.changes === 0) {
            throw new Error(`Context device with id "${contextDeviceId}" not found`);
        }
    }

    public async acceptCommandSet(commandSetId: string): Promise<void> {
        const statement = this.db.prepare<[string]>(`
            UPDATE command_sets
            SET is_accepted = 1
            WHERE id = ?
        `);

        const result = statement.run(commandSetId);

        if (result.changes === 0) {
            throw new Error(`Command set with id "${commandSetId}" not found`);
        }
    }

    private loadSolution(messageId: string): Solution {
        const statement = this.db.prepare<[string], CommandSetRow>(`
            SELECT id                AS id,
                   order_number      AS orderNumber,
                   context_device_id AS contextDeviceId,
                   content           AS content,
                   is_accepted       AS isAccepted
            FROM command_sets
            WHERE chat_message_id = ?
            ORDER BY orderNumber
        `);

        const commandSetRows = statement.all(messageId);
        const commandSets = [];

        for (const row of commandSetRows) {
            commandSets.push(new CommandSet(row.contextDeviceId, row.content, row.isAccepted === 1, row.id))
        }

        return new Solution(commandSets);
    }

    private loadChat(contextId: string, selectedLanguageModel: LanguageModel | null): Chat {
        const statement = this.db.prepare<[string], MessageRow>(`
            SELECT id             AS id,
                   order_number   AS orderNumber,
                   content        AS content,
                   type           AS type,
                   language_model AS languageModel
            FROM chat_messages
            WHERE context_id = ?
            ORDER BY order_number
        `);

        const messageRows = statement.all(contextId);
        const messages = [];

        for (const row of messageRows) {
            if (row.type === "userMessage") {
                const newMessage = new UserMessage(row.content, row.id);
                messages.push(newMessage);
            } else if (row.type === "LLMMessage") {
                const solution = this.loadSolution(row.id);
                const newMessage = new LLMMessage(row.content, row.languageModel as LanguageModel, solution, row.id);
                messages.push(newMessage);
            }
        }

        return new Chat(selectedLanguageModel, messages);
    }

    private loadContextDevices(context: Context, deviceProfiles: Array<DeviceProfile>): Array<ContextDevice> {
        const statement = this.db.prepare<[string], ContextDeviceRow>(`
            SELECT id                AS id,
                   terminal_log      AS terminalLog,
                   device_profile_id AS deviceProfileId
            FROM context_devices
            WHERE context_id = ?
        `);

        const deviceRows = statement.all(context.getId());
        const devices = [];

        for (const deviceRow of deviceRows) {
            const deviceProfile = deviceProfiles.find(deviceProfile => deviceProfile.getId() === deviceRow.deviceProfileId);
            if (!deviceProfile) {
                throw new Error("Unknown device profile");
            }
            const device = new ContextDevice(deviceProfile, context, deviceRow.id, deviceRow.terminalLog === '' ? '' : deviceRow.terminalLog + "\r\n\n[History restored]\n\n\r");
            devices.push(device);
        }

        return devices;
    }

    public async saveApiKeys(apiKeys: Map<ModelProvider, string>): Promise<void> {
        if (!safeStorage.isEncryptionAvailable()) {
            throw new Error("Secure encryption is not available on this system");
        }

        const deleteAllStatement = this.db.prepare(`
            DELETE
            FROM api_keys
        `);

        const insertStatement = this.db.prepare(`
            INSERT INTO api_keys (provider, encrypted_key)
            VALUES (?, ?)
        `);

        const tx = this.db.transaction(() => {
            deleteAllStatement.run();

            for (const [provider, apiKey] of apiKeys.entries()) {
                if (!apiKey.trim()) {
                    continue;
                }

                const encryptedKey = safeStorage.encryptString(apiKey);
                insertStatement.run(provider, encryptedKey);
            }
        });

        tx();
    }

    public async loadApiKeys(): Promise<Map<ModelProvider, string>> {
        if (!safeStorage.isEncryptionAvailable()) {
            throw new Error("Secure encryption is not available on this system");
        }

        const statement = this.db.prepare<
            [],
            { provider: ModelProvider; encrypted_key: Buffer }
        >(`
            SELECT provider, encrypted_key
            FROM api_keys
        `);

        const rows = statement.all();
        const apiKeys = new Map<ModelProvider, string>();

        for (const row of rows) {
            const decryptedKey = safeStorage.decryptString(row.encrypted_key);
            apiKeys.set(row.provider, decryptedKey);
        }

        return apiKeys;
    }

    public async renameContext(contextId: string, newName: string) {
        const statement = this.db.prepare<[string, string]>(`
            UPDATE contexts
            SET context_name = ?
            WHERE id = ?
        `);

        const result = statement.run(newName, contextId);

        if (result.changes === 0) {
            throw new Error(`Context with id "${contextId}" not found`);
        }
    }
}

export const persistenceService = PersistenceService.getInstance();