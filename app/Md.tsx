"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";   // chemistry formulas: \ce{...}
import macros from "@/lib/katexMacros.json";

const WITH_TABLES = [remarkGfm, remarkMath];
const MATH_ONLY = [remarkMath];
// macros: LaTeX commands the question banks use that KaTeX does not have
export const KATEX: import("react-markdown").Options["rehypePlugins"] = [[rehypeKatex, { macros: { ...macros } }]];

// remark-math only knows $...$ and $$...$$; the AP question bank also writes math as \( ... \) and \[ ... \]
// A multi-line $$ block must have both $$ on their own lines, or remark-math drops the first line and swallows the rest of the question
const fence = (all: string, m: string) => (!m.includes("\n") || (/^[ \t]*\n/.test(m) && /\n[ \t]*$/.test(m)) ? all : `\n\n$$\n${m.trim()}\n$$\n\n`);
// \[ ... \] is a formula, except plain words in brackets such as \[by using G.D.C.\]; the \\[6pt] line spacing is not an opening \[
const display = (all: string, m: string) => (m.includes("$") || /^[A-Za-z .,']+$/.test(m) ? all : `$$${m}$$`);
// \( ... \) inside \text{...} is left for KaTeX: turning it into $ would cut the formula in two
const inline = (all: string, text: string | undefined, m: string) => (text ? all : `$${m}$`);
const tex = (s: string) => s
  .replace(/&\s*for\s+/g, "&\\text{for } ")
  .replace(/\\,\s*\$\$(\\\$[^$\n]*)\$\$/g, (_, m) => `\\, ${m}`)   // a money amount wrapped in $$ inside a formula
  .replace(/\\\$\$(?!\$)/g, () => "\\$ $")                          // a dollar sign written right before a formula
  // \$ inside a formula ($x = \$5$): the markdown parser would end the formula there
  .replace(/(?<![\\$])(\$\$?)((?:\\[\s\S]|(?!\n[ \t]*\n)[^$\\])+?)\1/g, (_, d, m) => d + m.replace(/\\\\|\\\$/g, (t: string) => (t ==="\\$" ? "\\text{\\textdollar}" : t)) + d)
  .replace(/\$(\(\d\)|or)\$(?=\\hspace|\s*\\end\{)/g, (_, w) => `\\text{${w}}`)   // stray $or$ / $(1)$ inside an aligned block
  .replace(/\|p\{[\d.]+cm\}/g, "|l")                                 // KaTeX has no fixed-width table column
  .replace(/\\text\{([A-Z]*)\\hat\{([A-Z])\}([A-Z]*)\}/g, "\\mathrm{$1\\hat{$2}$3}")
  .replace(/(?<!\\)\\\[((?:(?!(?<!\\)\\\[)[\s\S])+?)\\\]/g, display)
  .replace(/\$\$([\s\S]+?)\$\$/g, fence)
  .replace(/(\\(?:text|mbox)\{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*\})|(?<!\\)\\\(([\s\S]+?)\\\)/g, inline);

// Md: markdown + KaTeX in the exam-style wrapper; MdMath: math only, no wrapper (answer-choice text)
export const Md = ({ children }: { children: string }) => (
  <div className="exam-serif ib-md"><ReactMarkdown remarkPlugins={WITH_TABLES} rehypePlugins={KATEX}>{tex(children)}</ReactMarkdown></div>
);
export const MdMath = ({ children }: { children: string }) => <ReactMarkdown remarkPlugins={MATH_ONLY} rehypePlugins={KATEX}>{tex(children)}</ReactMarkdown>;
