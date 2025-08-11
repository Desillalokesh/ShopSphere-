import os
import requests
from django.utils.text import slugify
from django.core.files.base import ContentFile
from datetime import datetime
from decimal import Decimal
from shop.models import Category, Product, Carousel  
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Insert sample data into the database'

    def handle(self, *args, **kwargs):
        # 🧪 Example: add a category
        if not Category.objects.filter(name='Electronics').exists():
            Category.objects.create(name='Electronics')
            self.stdout.write(self.style.SUCCESS('✔ Created Electronics category'))
        else:
            self.stdout.write('⚠ Electronics category already exists')
os.makedirs('media/product_images', exist_ok=True)
os.makedirs('media/carousel_images', exist_ok=True)

# Function to download and save image
def download_image(url, folder, filename):
    response = requests.get(url)
    if response.status_code == 200:
        path = os.path.join(folder, filename)
        with open(path, 'wb') as f:
            f.write(response.content)
        return path
    return None

categories = [
    {'name': 'Electronics', 'description': 'Latest gadgets and tech accessories.', 'is_active': True},
    {'name': 'Fashion', 'description': 'Trendy apparel and accessories.', 'is_active': True},
    {'name': 'Home & Kitchen', 'description': 'Essentials for your home.', 'is_active': True},
    {'name': 'Beauty & Personal Care', 'description': 'Premium beauty products.', 'is_active': True},
    {'name': 'Sports & Outdoors', 'description': 'Gear for active lifestyles.', 'is_active': True},
    {'name': 'Books & Stationery', 'description': 'Books and office supplies.', 'is_active': True},
    {'name': 'Toys & Games', 'description': 'Fun for kids and adults.', 'is_active': True},
    {'name': 'Health & Wellness', 'description': 'Products for a healthy life.', 'is_active': True},
    {'name': 'Jewelry & Watches', 'description': 'Elegant accessories.', 'is_active': True},
    {'name': 'Automotive', 'description': 'Car accessories and tools.', 'is_active': True},
]

category_objects = []
for cat in categories:
    category, created = Category.objects.get_or_create(
        name=cat['name'],
        defaults={'description': cat['description'], 'is_active': cat['is_active']}
    )
    category_objects.append(category)
    print(f"Created/Retrieved Category: {category.name}")

# Product Data with Unsplash Image URLs
products = [
    # Electronics
    {'category': category_objects[0], 'name': 'Smartphone Ultra', 'slug': slugify('Smartphone Ultra'), 'image_url': 'https://images.unsplash.com/photo-1605236453806-6b976e56e720', 'image_name': 'smartphone_ultra.jpg', 'description': '5G smartphone with 256GB storage.', 'price': Decimal('799.99'), 'discount': Decimal('10.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[0], 'name': 'Wireless Headphones', 'slug': slugify('Wireless Headphones'), 'image_url': 'https://images.unsplash.com/photo-1613040809024-b297652e5ffc', 'image_name': 'wireless_headphones.jpg', 'description': 'Noise-cancelling over-ear headphones.', 'price': Decimal('199.99'), 'discount': Decimal('5.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[0], 'name': 'Smart Watch', 'slug': slugify('Smart Watch'), 'image_url': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12', 'image_name': 'smart_watch.jpg', 'description': 'Fitness tracker with heart rate monitor.', 'price': Decimal('149.99'), 'discount': Decimal('0.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[0], 'name': '4K Smart TV', 'slug': slugify('4K Smart TV'), 'image_url': 'https://images.unsplash.com/photo-1593784991095-8c585c6e10a7', 'image_name': '4k_smart_tv.jpg', 'description': '55-inch 4K UHD smart TV.', 'price': Decimal('499.99'), 'discount': Decimal('15.00'), 'stock_quantity': 20, 'is_active': True},
    {'category': category_objects[0], 'name': 'Laptop Pro', 'slug': slugify('Laptop Pro'), 'image_url': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a0a6', 'image_name': 'laptop_pro.jpg', 'description': '16GB RAM, 512GB SSD laptop.', 'price': Decimal('1299.99'), 'discount': Decimal('10.00'), 'stock_quantity': 30, 'is_active': True},
    # Fashion
    {'category': category_objects[1], 'name': 'Leather Jacket', 'slug': slugify('Leather Jacket'), 'image_url': 'https://images.unsplash.com/photo-1521223340977-0b0fd02ebd4b', 'image_name': 'leather_jacket.jpg', 'description': 'Premium leather jacket.', 'price': Decimal('89.99'), 'discount': Decimal('0.00'), 'stock_quantity': 25, 'is_active': True},
    {'category': category_objects[1], 'name': 'Sneakers', 'slug': slugify('Sneakers'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'sneakers.jpg', 'description': 'Comfortable casual sneakers.', 'price': Decimal('59.99'), 'discount': Decimal('5.00'), 'stock_quantity': 70, 'is_active': True},
    {'category': category_objects[1], 'name': 'Sunglasses', 'slug': slugify('Sunglasses'), 'image_url': 'https://images.unsplash.com/photo-1572635196237-14b3f81f6b1d', 'image_name': 'sunglasses.jpg', 'description': 'UV-protected stylish sunglasses.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 100, 'is_active': True},
    {'category': category_objects[1], 'name': 'Formal Shirt', 'slug': slugify('Formal Shirt'), 'image_url': 'https://images.unsplash.com/photo-1603251578621-1e08a28286c4', 'image_name': 'formal_shirt.jpg', 'description': 'Slim-fit cotton shirt.', 'price': Decimal('39.99'), 'discount': Decimal('10.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[1], 'name': 'Handbag', 'slug': slugify('Handbag'), 'image_url': 'https://images.unsplash.com/photo-1584917865442-158b4a4f0113', 'image_name': 'handbag.jpg', 'description': 'Elegant leather handbag.', 'price': Decimal('79.99'), 'discount': Decimal('0.00'), 'stock_quantity': 40, 'is_active': True},
    # Home & Kitchen
    {'category': category_objects[2], 'name': 'Cookware Set', 'slug': slugify('Cookware Set'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'cookware_set.jpg', 'description': '7-piece non-stick cookware.', 'price': Decimal('99.99'), 'discount': Decimal('15.00'), 'stock_quantity': 30, 'is_active': True},
    {'category': category_objects[2], 'name': 'Air Fryer', 'slug': slugify('Air Fryer'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'air_fryer.jpg', 'description': '5L digital air fryer.', 'price': Decimal('89.99'), 'discount': Decimal('10.00'), 'stock_quantity': 25, 'is_active': True},
    {'category': category_objects[2], 'name': 'Bedding Set', 'slug': slugify('Bedding Set'), 'image_url': 'https://images.unsplash.com/photo-1584100936595-3a5dd13b6e6e', 'image_name': 'bedding_set.jpg', 'description': 'Queen-size cotton bedding.', 'price': Decimal('69.99'), 'discount': Decimal('0.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[2], 'name': 'Coffee Maker', 'slug': slugify('Coffee Maker'), 'image_url': 'https://images.unsplash.com/photo-1518837695005-208d18b3f429', 'image_name': 'coffee_maker.jpg', 'description': 'Programmable drip coffee maker.', 'price': Decimal('49.99'), 'discount': Decimal('5.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[2], 'name': 'Table Lamp', 'slug': slugify('Table Lamp'), 'image_url': 'https://images.unsplash.com/photo-1519643381402-0e77cee6a8cd', 'image_name': 'table_lamp.jpg', 'description': 'LED touch table lamp.', 'price': Decimal('34.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    # Beauty & Personal Care
    {'category': category_objects[3], 'name': 'Face Serum', 'slug': slugify('Face Serum'), 'image_url': 'https://images.unsplash.com/photo-1616394584738-fc6e6126b7c8', 'image_name': 'face_serum.jpg', 'description': 'Hydrating vitamin C serum.', 'price': Decimal('24.99'), 'discount': Decimal('5.00'), 'stock_quantity': 80, 'is_active': True},
    {'category': category_objects[3], 'name': 'Shampoo', 'slug': slugify('Shampoo'), 'image_url': 'https://images.unsplash.com/photo-1608245441761-1b6f11229c66', 'image_name': 'shampoo.jpg', 'description': 'Sulfate-free nourishing shampoo.', 'price': Decimal('14.99'), 'discount': Decimal('0.00'), 'stock_quantity': 100, 'is_active': True},
    {'category': category_objects[3], 'name': 'Electric Toothbrush', 'slug': slugify('Electric Toothbrush'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'electric_toothbrush.jpg', 'description': 'Rechargeable toothbrush.', 'price': Decimal('39.99'), 'discount': Decimal('10.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[3], 'name': 'Perfume', 'slug': slugify('Perfume'), 'image_url': 'https://images.unsplash.com/photo-1587019830136-3ce0c0db79c0', 'image_name': 'perfume.jpg', 'description': 'Long-lasting floral fragrance.', 'price': Decimal('59.99'), 'discount': Decimal('0.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[3], 'name': 'Moisturizer', 'slug': slugify('Moisturizer'), 'image_url': 'https://images.unsplash.com/photo-1594036143957-12e4c7e0b7f6', 'image_name': 'moisturizer.jpg', 'description': 'Daily hydrating cream.', 'price': Decimal('19.99'), 'discount': Decimal('5.00'), 'stock_quantity': 70, 'is_active': True},
    # Sports & Outdoors
    {'category': category_objects[4], 'name': 'Yoga Mat', 'slug': slugify('Yoga Mat'), 'image_url': 'https://images.unsplash.com/photo-1601925263749-3b24d8a2a6e9', 'image_name': 'yoga_mat.jpg', 'description': 'Non-slip yoga mat.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[4], 'name': 'Camping Tent', 'slug': slugify('Camping Tent'), 'image_url': 'https://images.unsplash.com/photo-1504280390367-5d8e3a7a7149', 'image_name': 'camping_tent.jpg', 'description': '4-person waterproof tent.', 'price': Decimal('99.99'), 'discount': Decimal('10.00'), 'stock_quantity': 20, 'is_active': True},
    {'category': category_objects[4], 'name': 'Running Shoes', 'slug': slugify('Running Shoes'), 'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', 'image_name': 'running_shoes.jpg', 'description': 'Lightweight running shoes.', 'price': Decimal('69.99'), 'discount': Decimal('5.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[4], 'name': 'Dumbbell Set', 'slug': slugify('Dumbbell Set'), 'image_url': 'https://images.unsplash.com/photo-1596340393790-8e76b7d133fc', 'image_name': 'dumbbell_set.jpg', 'description': 'Adjustable 20kg dumbbells.', 'price': Decimal('79.99'), 'discount': Decimal('0.00'), 'stock_quantity': 30, 'is_active': True},
    {'category': category_objects[4], 'name': 'Bicycle Helmet', 'slug': slugify('Bicycle Helmet'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'bicycle_helmet.jpg', 'description': 'Safety-certified helmet.', 'price': Decimal('34.99'), 'discount': Decimal('0.00'), 'stock_quantity': 40, 'is_active': True},
    # Books & Stationery
    {'category': category_objects[5], 'name': 'Notebook', 'slug': slugify('Notebook'), 'image_url': 'https://images.unsplash.com/photo-1517849845537-4d257902454a', 'image_name': 'notebook.jpg', 'description': 'Hardcover A5 notebook.', 'price': Decimal('9.99'), 'discount': Decimal('0.00'), 'stock_quantity': 100, 'is_active': True},
    {'category': category_objects[5], 'name': 'Fountain Pen', 'slug': slugify('Fountain Pen'), 'image_url': 'https://images.unsplash.com/photo-1513542789411-4e7c1e3562e2', 'image_name': 'fountain_pen.jpg', 'description': 'Smooth-writing fountain pen.', 'price': Decimal('19.99'), 'discount': Decimal('5.00'), 'stock_quantity': 80, 'is_active': True},
    {'category': category_objects[5], 'name': 'Bestseller Novel', 'slug': slugify('Bestseller Novel'), 'image_url': 'https://images.unsplash.com/photo-1544716278-ca5e3f4ebf0c', 'image_name': 'bestseller_novel.jpg', 'description': 'Popular fiction novel.', 'price': Decimal('14.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[5], 'name': 'Desk Organizer', 'slug': slugify('Desk Organizer'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'desk_organizer.jpg', 'description': 'Wooden desk organizer.', 'price': Decimal('24.99'), 'discount': Decimal('0.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[5], 'name': 'Planner', 'slug': slugify('Planner'), 'image_url': 'https://images.unsplash.com/photo-1519227356667-8f2f1c90e419', 'image_name': 'planner.jpg', 'description': '2025 daily planner.', 'price': Decimal('12.99'), 'discount': Decimal('5.00'), 'stock_quantity': 70, 'is_active': True},
    # Toys & Games
    {'category': category_objects[6], 'name': 'Building Blocks', 'slug': slugify('Building Blocks'), 'image_url': 'https://images.unsplash.com/photo-1587654780291-39c9404d746b', 'image_name': 'building_blocks.jpg', 'description': '500-piece building block set.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[6], 'name': 'Board Game', 'slug': slugify('Board Game'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'board_game.jpg', 'description': 'Family strategy board game.', 'price': Decimal('34.99'), 'discount': Decimal('10.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[6], 'name': 'Action Figure', 'slug': slugify('Action Figure'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'action_figure.jpg', 'description': 'Collectible superhero figure.', 'price': Decimal('19.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[6], 'name': 'Puzzle', 'slug': slugify('Puzzle'), 'image_url': 'https://images.unsplash.com/photo-1509043759401-136742328bb8', 'image_name': 'puzzle.jpg', 'description': '1000-piece jigsaw puzzle.', 'price': Decimal('14.99'), 'discount': Decimal('5.00'), 'stock_quantity': 70, 'is_active': True},
    {'category': category_objects[6], 'name': 'Remote Control Car', 'slug': slugify('Remote Control Car'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'rc_car.jpg', 'description': 'High-speed RC car.', 'price': Decimal('49.99'), 'discount': Decimal('0.00'), 'stock_quantity': 30, 'is_active': True},
    # Health & Wellness
    {'category': category_objects[7], 'name': 'Vitamin Supplement', 'slug': slugify('Vitamin Supplement'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'vitamin_supplement.jpg', 'description': 'Multivitamin tablets.', 'price': Decimal('19.99'), 'discount': Decimal('0.00'), 'stock_quantity': 100, 'is_active': True},
    {'category': category_objects[7], 'name': 'Massage Gun', 'slug': slugify('Massage Gun'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'massage_gun.jpg', 'description': 'Portable muscle massager.', 'price': Decimal('89.99'), 'discount': Decimal('10.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[7], 'name': 'Water Bottle', 'slug': slugify('Water Bottle'), 'image_url': 'https://images.unsplash.com/photo-1602143407151-0b5b8014a8ca', 'image_name': 'water_bottle.jpg', 'description': '1L BPA-free water bottle.', 'price': Decimal('14.99'), 'discount': Decimal('0.00'), 'stock_quantity': 80, 'is_active': True},
    {'category': category_objects[7], 'name': 'Resistance Bands', 'slug': slugify('Resistance Bands'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'resistance_bands.jpg', 'description': 'Set of 5 resistance bands.', 'price': Decimal('24.99'), 'discount': Decimal('5.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[7], 'name': 'Aromatherapy Diffuser', 'slug': slugify('Aromatherapy Diffuser'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'diffuser.jpg', 'description': 'Essential oil diffuser.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 50, 'is_active': True},
    # Jewelry & Watches
    {'category': category_objects[8], 'name': 'Silver Necklace', 'slug': slugify('Silver Necklace'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'silver_necklace.jpg', 'description': 'Sterling silver pendant necklace.', 'price': Decimal('49.99'), 'discount': Decimal('0.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[8], 'name': 'Wristwatch', 'slug': slugify('Wristwatch'), 'image_url': 'https://images.unsplash.com/photo-1524592094714-0f25c502e9b4', 'image_name': 'wristwatch.jpg', 'description': 'Analog stainless steel watch.', 'price': Decimal('99.99'), 'discount': Decimal('10.00'), 'stock_quantity': 30, 'is_active': True},
    {'category': category_objects[8], 'name': 'Earrings', 'slug': slugify('Earrings'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'earrings.jpg', 'description': 'Gold-plated hoop earrings.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[8], 'name': 'Bracelet', 'slug': slugify('Bracelet'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'bracelet.jpg', 'description': 'Charm bracelet with beads.', 'price': Decimal('39.99'), 'discount': Decimal('5.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[8], 'name': 'Ring', 'slug': slugify('Ring'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'ring.jpg', 'description': 'Silver band ring.', 'price': Decimal('24.99'), 'discount': Decimal('0.00'), 'stock_quantity': 70, 'is_active': True},
    # Automotive
    {'category': category_objects[9], 'name': 'Car Vacuum Cleaner', 'slug': slugify('Car Vacuum Cleaner'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'car_vacuum.jpg', 'description': 'Portable car vacuum.', 'price': Decimal('39.99'), 'discount': Decimal('0.00'), 'stock_quantity': 50, 'is_active': True},
    {'category': category_objects[9], 'name': 'Dash Cam', 'slug': slugify('Dash Cam'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'dash_cam.jpg', 'description': '1080p dash camera.', 'price': Decimal('59.99'), 'discount': Decimal('10.00'), 'stock_quantity': 40, 'is_active': True},
    {'category': category_objects[9], 'name': 'Car Floor Mats', 'slug': slugify('Car Floor Mats'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'floor_mats.jpg', 'description': 'All-weather floor mats.', 'price': Decimal('29.99'), 'discount': Decimal('0.00'), 'stock_quantity': 60, 'is_active': True},
    {'category': category_objects[9], 'name': 'Phone Mount', 'slug': slugify('Phone Mount'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'phone_mount.jpg', 'description': 'Universal car phone mount.', 'price': Decimal('14.99'), 'discount': Decimal('5.00'), 'stock_quantity': 80, 'is_active': True},
    {'category': category_objects[9], 'name': 'Tire Inflator', 'slug': slugify('Tire Inflator'), 'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image_name': 'tire_inflator.jpg', 'description': 'Portable tire inflator.', 'price': Decimal('49.99'), 'discount': Decimal('0.00'), 'stock_quantity': 30, 'is_active': True},
]

for prod in products:
    product, created = Product.objects.get_or_create(
        slug=prod['slug'],
        defaults={
            'category': prod['category'],
            'name': prod['name'],
            'description': prod['description'],
            'price': prod['price'],
            'discount': prod['discount'],
            'stock_quantity': prod['stock_quantity'],
            'is_active': prod['is_active'],
        }
    )
    if created:
        # Download and save image
        image_path = download_image(prod['image_url'], 'media/product_images', prod['image_name'])
        if image_path:
            with open(image_path, 'rb') as f:
                product.image.save(prod['image_name'], ContentFile(f.read()))
            print(f"Saved image for Product: {product.name}")
    print(f"Created/Retrieved Product: {product.name}")

# Carousel Data with Unsplash Image URLs
carousels = [
    {'title': 'Mega Sale', 'description': 'Up to 50% off sitewide!', 'image_url': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2', 'image_name': 'mega_sale.jpg', 'link_url': 'https://yourdomain.com/sale', 'is_active': True, 'order': 1},
    {'title': 'New Electronics', 'description': 'Discover the latest tech gadgets.', 'image_url': 'https://images.unsplash.com/photo-1516321318423-3b35e2979c6e', 'image_name': 'new_electronics.jpg', 'link_url': 'https://yourdomain.com/electronics', 'is_active': True, 'order': 2},
    {'title': 'Fashion Trends', 'description': 'Shop the hottest styles.', 'image_url': 'https://images.unsplash.com/photo-1483985988355-763728e1935b', 'image_name': 'fashion_trends.jpg', 'link_url': 'https://yourdomain.com/fashion', 'is_active': True, 'order': 3},
    {'title': 'Free Shipping', 'description': 'Free shipping on orders over $50.', 'image_url': 'https://images.unsplash.com/photo-1516321318423-3b35e2979c6e', 'image_name': 'free_shipping.jpg', 'link_url': 'https://yourdomain.com/shipping', 'is_active': True, 'order': 4},
    {'title': 'Gift Ideas', 'description': 'Find the perfect gift for any occasion.', 'image_url': 'https://images.unsplash.com/photo-1516321318423-3b35e2979c6e', 'image_name': 'gift_ideas.jpg', 'link_url': 'https://yourdomain.com/gifts', 'is_active': True, 'order': 5},
]

for car in carousels:
    carousel, created = Carousel.objects.get_or_create(
        title=car['title'],
        defaults={
            'description': car['description'],
            'link_url': car['link_url'],
            'is_active': car['is_active'],
            'order': car['order'],
        }
    )
    if created:
        # Download and save image
        image_path = download_image(car['image_url'], 'media/carousel_images', car['image_name'])
        if image_path:
            with open(image_path, 'rb') as f:
                carousel.image.save(car['image_name'], ContentFile(f.read()))
            print(f"Saved image for Carousel: {carousel.title}")
    print(f"Created/Retrieved Carousel: {carousel.title}")

print("Sample data and image insertion complete!")