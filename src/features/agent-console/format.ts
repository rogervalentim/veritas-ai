const integer = new Intl.NumberFormat("pt-BR");

export const formatTokens = (n: number) => integer.format(n);

export const formatMs = (ms: number) =>
  ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms} ms`;

export const formatUsd = (usd: number) => `US$ ${usd.toFixed(4)}`;

export const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

export const formatDayTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
