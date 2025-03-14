#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
webp_to_png.py - 将webp图像转换为png格式

用法:
    python webp_to_png.py <输入webp文件路径> <输出图像名称>

示例:
    python webp_to_png.py input.webp output
    # 将生成 output.png

依赖:
    - Pillow库: pip install Pillow
"""

import os
import sys
from PIL import Image


def convert_webp_to_png(input_path, output_name):
    """
    将webp图像转换为png格式
    
    Args:
        input_path: webp图像的路径
        output_name: 输出png图像的名称（不包含扩展名）
    
    Returns:
        输出文件的路径
    """
    # 检查输入文件是否存在
    if not os.path.exists(input_path):
        print(f"错误: 输入文件 '{input_path}' 不存在")
        return None
    
    # 检查输入文件是否为webp格式
    if not input_path.lower().endswith('.webp'):
        print(f"警告: 输入文件 '{input_path}' 可能不是webp格式")
    
    try:
        # 打开webp图像
        img = Image.open(input_path)
        
        # 构建输出文件路径
        output_path = f"{output_name}.png"
        
        # 保存为png格式
        img.save(output_path, 'PNG')
        
        print(f"转换成功: '{input_path}' -> '{output_path}'")
        return output_path
    
    except Exception as e:
        print(f"转换过程中出错: {str(e)}")
        return None


def main():
    """主函数"""
    # 检查命令行参数
    if len(sys.argv) != 3:
        print("用法: python webp_to_png.py <输入webp文件路径> <输出图像名称>")
        print("示例: python webp_to_png.py input.webp output")
        sys.exit(1)
    
    # 获取命令行参数
    input_path = sys.argv[1]
    output_name = sys.argv[2]
    
    # 执行转换
    convert_webp_to_png(input_path, output_name)


if __name__ == "__main__":
    main()