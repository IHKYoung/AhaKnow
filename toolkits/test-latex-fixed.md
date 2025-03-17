# 特殊 LaTeX 格式测试（修复版）

## 卡尔曼滤波方程

### 状态方程

[
\mathbf{x}_k = \mathbf{A}\mathbf{x}_{k-1} + \mathbf{B}\mathbf{u}_k + \mathbf{w}_k
]

其中，(\mathbf{x}_k) 是时刻 (k) 的状态向量，(\mathbf{A}) 是状态转移矩阵，(\mathbf{B}) 是控制输入矩阵，(\mathbf{u}_k) 是控制向量，(\mathbf{w}_k) 是过程噪声，通常假设为零均值高斯噪声。

### 观测方程

[
\mathbf{z}_k = \mathbf{H}\mathbf{x}_k + \mathbf{v}_k
]

其中，(\mathbf{z}_k) 是观测向量，(\mathbf{H}) 是观测矩阵，(\mathbf{v}_k) 是观测噪声，通常假设为零均值高斯噪声。

## 常见的 LaTeX 格式

### 标准行内公式

这是一个标准的行内公式：$E=mc^2$

### 标准块级公式

这是一个标准的块级公式：

$$
\frac{d}{dx}\left( \int_{a}^{x} f(t)\,dt\right)=f(x)
$$

### 特殊格式的行内公式

这是一个特殊格式的行内公式：(\mathbf{x}_k) 和 (\vec{v})

### 特殊格式的块级公式

这是一个特殊格式的块级公式：

[
\begin{pmatrix}
 a & b \\
 c & d
\end{pmatrix}
]

### 图片链接格式的公式

这是一个图片链接格式的公式：

![equation](https://latex.codecogs.com/svg.latex?E%3Dmc%5E2)

## 测试多行 LaTeX 块

[
\begin{aligned}
\nabla \times \vec{\mathbf{B}} -\, \frac1c\, \frac{\partial\vec{\mathbf{E}}}{\partial t} & = \frac{4\pi}{c}\vec{\mathbf{j}} \\
\nabla \cdot \vec{\mathbf{E}} & = 4 \pi \rho \\
\nabla \times \vec{\mathbf{E}}\, +\, \frac1c\, \frac{\partial\vec{\mathbf{B}}}{\partial t} & = \vec{\mathbf{0}} \\
\nabla \cdot \vec{\mathbf{B}} & = 0
\end{aligned}
]

## 测试正常 Markdown 链接

[这是一个正常的 Markdown 链接](https://example.com)

## 测试混合格式

正常的 Markdown 链接和 LaTeX 公式混合：[这是一个链接](https://example.com) 和 $E=mc^2$

正常的列表和 LaTeX 公式混合：

- 项目 1：$E=mc^2$
- 项目 2：(\mathbf{x}_k)
- 项目 3：[
  \mathbf{K}_k = \mathbf{P}_{k|k-1}\mathbf{H}^T(\mathbf{H}\mathbf{P}_{k|k-1}\mathbf{H}^T + \mathbf{R}_k)^{-1}
  ]
