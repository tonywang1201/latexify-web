import temml from "temml";

export function latexToMathML(latex: string): string {
  return temml.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
  });
}
