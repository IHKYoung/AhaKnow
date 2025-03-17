# 特殊 LaTeX 格式测试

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

## 预测步骤

### 状态预测

[
\hat{\mathbf{x}}_{k|k-1} = \mathbf{A}\hat{\mathbf{x}}_{k-1|k-1} + \mathbf{B}\mathbf{u}_k
]

### 协方差预测

[
\mathbf{P}_{k|k-1} = \mathbf{A}\mathbf{P}_{k-1|k-1}\mathbf{A}^T + \mathbf{Q}_k
]

## 更新步骤

### 卡尔曼增益

[
\mathbf{K}_k = \mathbf{P}_{k|k-1}\mathbf{H}^T(\mathbf{H}\mathbf{P}_{k|k-1}\mathbf{H}^T + \mathbf{R}_k)^{-1}
]

### 状态更新

[
\hat{\mathbf{x}}_{k|k} = \hat{\mathbf{x}}_{k|k-1} + \mathbf{K}_k(\mathbf{z}_k - \mathbf{H}\hat{\mathbf{x}}_{k|k-1})
]

### 协方差更新

[
\mathbf{P}_{k|k} = (\mathbf{I} - \mathbf{K}_k\mathbf{H})\mathbf{P}_{k|k-1}
]

## 混合格式测试

这是一个标准的行内公式：$E=mc^2$

这是一个标准的块级公式：

$$
\frac{d}{dx}\left( \int_{a}^{x} f(t)\,dt\right)=f(x)
$$

这是一个特殊格式的行内公式：(\mathbf{x}_k) 和 (\vec{v})

这是一个特殊格式的块级公式：

[
\begin{pmatrix}
 a & b \\
 c & d
\end{pmatrix}
]

这是一个图片链接格式的公式：

![equation](https://latex.codecogs.com/svg.latex?E%3Dmc%5E2)
