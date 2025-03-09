from PIL import Image, ImageDraw, ImageFilter

def create_rounded_icon(input_path, output_prefix="icon"):
    # Open the image
    img = Image.open(input_path).convert("RGBA")
    
    # Create a mask for the rounded corners
    size = min(img.size)  # Make it square based on the shortest side
    img = img.resize((size, size), Image.LANCZOS)
    
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    radius = size // 5  # Adjust roundness here
    draw.rounded_rectangle((0, 0, size, size), radius, fill=255)
    
    # Apply the mask
    img.putalpha(mask)
    
    # Create a shadow
    shadow = Image.new("RGBA", (size + 20, size + 20), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle((10, 10, size + 10, size + 10), radius, fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    
    # Merge shadow and image
    final_img = Image.new("RGBA", shadow.size, (255, 255, 255, 0))
    final_img.paste(shadow, (0, 0), shadow)
    final_img.paste(img, (10, 10), img)
    
    # Save to different formats
    final_img.save(f"{output_prefix}.png", "PNG")
    final_img.save(f"{output_prefix}.ico", "ICO")
    final_img.save(f"{output_prefix}.icns", "ICNS")
    
    print("Icons saved as PNG, ICO, ICNS.")

# Example usage
create_rounded_icon(r"C:\Users\Quite\Pictures\ahaknow\ahaknow.webp")
