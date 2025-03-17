/**
 * 全局模型配置
 */

// LaTeX渲染配置
export const latexConfig = {
  // LaTeX指令
  getLatexInstructions: (): string => {
    return `
请使用标准的LaTeX标记方式表示数学公式：
- 使用 $...$ 表示行内LaTeX公式（inline math）
- 使用 $$...$$ 表示块级LaTeX公式（display math）
`
  }
}
