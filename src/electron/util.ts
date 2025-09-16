export function isDev(): boolean {
  return process.env.NODE_ENV === 'development';
}

export function sleep(seconds: number) {
    return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}