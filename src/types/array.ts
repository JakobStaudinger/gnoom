export type ArrayIndexKeys<Args extends readonly unknown[]> = keyof Args &
  `${number}`;
