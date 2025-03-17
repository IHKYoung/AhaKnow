# LaTeX 渲染全面测试

## 基本标记

### 行内公式

行内公式使用单个美元符号包围：$E=mc^2$

### 块级公式

块级公式使用双美元符号包围：

$$
\frac{d}{dx}\left( \int_{a}^{x} f(t)\,dt\right)=f(x)
$$

## 数学符号

### 希腊字母

$\alpha, \beta, \gamma, \delta, \epsilon, \zeta, \eta, \theta, \iota, \kappa, \lambda, \mu, \nu, \xi, \omicron, \pi, \rho, \sigma, \tau, \upsilon, \phi, \chi, \psi, \omega$

### 上标和下标

上标：$x^2, x^{y+z}$

下标：$x_2, x_{y+z}$

组合：$x^2_3, x^{2+y}_{3-z}$

### 分数和开方

分数：$\frac{x+y}{2z}$

开方：$\sqrt{x+y}, \sqrt[3]{x+y}$

### 求和和求积

求和：$\sum_{i=1}^{n} x_i$

求积：$\prod_{i=1}^{n} x_i$

积分：$\int_{a}^{b} f(x) \, dx$

多重积分：$\iint_{D} f(x,y) \, dx \, dy$

### 极限和导数

极限：$\lim_{x \to 0} \frac{\sin x}{x} = 1$

导数：$f'(x), f''(x), \frac{df}{dx}, \frac{d^2f}{dx^2}$

偏导数：$\frac{\partial f}{\partial x}, \frac{\partial^2 f}{\partial x \partial y}$

## 矩阵和行列式

### 矩阵

$$
\begin{pmatrix}
 a & b \\
 c & d
\end{pmatrix}
$$

$$
\begin{bmatrix}
 a & b \\
 c & d
\end{bmatrix}
$$

$$
\begin{vmatrix}
 a & b \\
 c & d
\end{vmatrix}
$$

### 多行公式

$$
\begin{aligned}
\nabla \times \vec{\mathbf{B}} -\, \frac1c\, \frac{\partial\vec{\mathbf{E}}}{\partial t} & = \frac{4\pi}{c}\vec{\mathbf{j}} \\
\nabla \cdot \vec{\mathbf{E}} & = 4 \pi \rho \\
\nabla \times \vec{\mathbf{E}}\, +\, \frac1c\, \frac{\partial\vec{\mathbf{B}}}{\partial t} & = \vec{\mathbf{0}} \\
\nabla \cdot \vec{\mathbf{B}} & = 0
\end{aligned}
$$

## 特殊符号和函数

### 数学运算符

$+, -, \times, \div, \pm, \mp, \cdot, \ast, \star, \circ, \bullet$

### 比较符号

$=, \neq, <, >, \leq, \geq, \ll, \gg, \sim, \approx, \cong, \equiv$

### 集合符号

$\in, \notin, \subset, \supset, \subseteq, \supseteq, \cup, \cap, \setminus, \emptyset$

### 逻辑符号

$\land, \lor, \lnot, \forall, \exists, \Rightarrow, \Leftarrow, \Leftrightarrow$

### 常用函数

$\sin x, \cos x, \tan x, \log x, \ln x, \exp x, \max(x,y), \min(x,y)$

## 特殊排版

### 大型括号

$$
\left( \frac{1}{1-x^2} \right)
$$

$$
\left\{ \begin{array}{ll}
 x^2 + y^2 = 1 \\
 x - y = 0
\end{array} \right.
$$

### 文本和空格

$\text{This is text in a formula: } x^2 + y^2 = r^2$

$x \quad y \qquad z$

### 特殊字体

$\mathbf{Bold}, \mathit{Italic}, \mathsf{Sans-serif}, \mathtt{Typewriter}, \mathcal{CALLIGRAPHIC}$

### 数学默认字体

$\mathbb{R}, \mathbb{Z}, \mathbb{N}, \mathbb{Q}, \mathbb{C}$

## 化学公式

$$
\ce{H2O + CO2 -> H2CO3}
$$

$$
\ce{Ca^2+ + 2OH- -> Ca(OH)2 v}
$$

## 物理公式

### 物理常数

$c = 299\,792\,458\,\text{m/s}$

$\hbar = 1.054\,571\,817...\times 10^{-34}\,\text{J}\cdot\text{s}$

### 量子力学

$$
\hat{H}\psi = E\psi
$$

$$
\hat{p} = -i\hbar\nabla
$$

### 相对论

$$
E = mc^2
$$

$$
E^2 = (pc)^2 + (mc^2)^2
$$

## 特殊格式测试

### Markdown 链接格式的 LaTeX

[\mathbf{x}_k = \mathbf{A}\mathbf{x}_{k-1} + \mathbf{B}\mathbf{u}_k + \mathbf{w}_k](\mathbf{x}_k)

### 图片链接格式的 LaTeX

![equation](https://latex.codecogs.com/svg.latex?E%3Dmc%5E2)

### LaTeX 公式测试

$$
\frac{1}{2} = \frac{3}{6}
$$

### LaTeX 公式测试

$$
\frac{1}{2} = \frac{3}{6}
$$

### LaTeX 公式测试

$$
\frac{1}{2} = \frac{3}{6}
$$
