const HEIC_TYPE = /image\/hei(c|f)/i;
const HEIC_NAME = /\.hei[cf]$/i;

export function isHeicFile(file: { name: string; type: string }): boolean {
  return HEIC_TYPE.test(file.type) || HEIC_NAME.test(file.name);
}
