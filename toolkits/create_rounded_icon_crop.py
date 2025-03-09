from PIL import Image, ImageDraw, ImageFilter

def create_rounded_icon(input_path, output_prefix="icon"):
    # 打开图像
    img = Image.open(input_path).convert("RGBA")
    
    # 确保图像是正方形
    size = min(img.size)  # 基于最短边使其成为正方形
    img = img.resize((size, size), Image.LANCZOS)
    
    # 计算中间80%的区域
    crop_size = int(size * 0.9)
    left = (size - crop_size) // 2
    top = (size - crop_size) // 2
    right = left + crop_size
    bottom = top + crop_size
    
    # 裁剪中间80%的区域
    img = img.crop((left, top, right, bottom))
    
    # 重新调整为原始大小
    img = img.resize((size, size), Image.LANCZOS)
    
    # 创建圆角蒙版
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    radius = size // 5  # 在这里调整圆角程度
    draw.rounded_rectangle((0, 0, size, size), radius, fill=255)
    
    # 应用蒙版
    img.putalpha(mask)
    
    # 创建阴影
    shadow = Image.new("RGBA", (size + 20, size + 20), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle((10, 10, size + 10, size + 10), radius, fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    
    # 合并阴影和图像
    final_img = Image.new("RGBA", shadow.size, (255, 255, 255, 0))
    final_img.paste(shadow, (0, 0), shadow)
    final_img.paste(img, (10, 10), img)
    
    # 保存为不同格式
    final_img.save(f"{output_prefix}.png", "PNG")
    final_img.save(f"{output_prefix}.ico", "ICO")
    final_img.save(f"{output_prefix}.icns", "ICNS")
    
    print(f"图标已保存为 {output_prefix}.png, {output_prefix}.ico, {output_prefix}.icns")

# 使用示例
create_rounded_icon(r"C:\Users\Quite\Pictures\ahaknow\ahaknow.webp")