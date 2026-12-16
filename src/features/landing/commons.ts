export type PhotoInfo = {
  file: string;
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
};

export const commonsName = (file: string) => encodeURIComponent(file.replaceAll(" ", "_"));
export const photoPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${commonsName(file)}`;
