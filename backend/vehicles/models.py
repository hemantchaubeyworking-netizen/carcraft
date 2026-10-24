from decimal import Decimal
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Vehicle(models.Model):
    STOCK_STATUS_CHOICES = (
        ('AVAILABLE', 'Available'),
        ('RESERVED', 'Reserved'),
        ('SOLD', 'Sold'),
        ('In Stock', 'In Stock'),
        ('Low Stock', 'Low Stock'),
        ('Out of Stock', 'Out of Stock'),
    )

    FUEL_TYPE_CHOICES = (
        ('Petrol', 'Petrol'),
        ('Diesel', 'Diesel'),
        ('Electric', 'Electric'),
        ('Hybrid', 'Hybrid'),
        ('CNG', 'CNG'),
    )

    TRANSMISSION_CHOICES = (
        ('Manual', 'Manual'),
        ('Automatic', 'Automatic'),
    )

    BODY_TYPE_CHOICES = (
        ('SUV', 'SUV'),
        ('Sedan', 'Sedan'),
        ('Hatchback', 'Hatchback'),
        ('MUV', 'MUV'),
        ('Coupe', 'Coupe'),
        ('Luxury', 'Luxury'),
    )

    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    variant = models.CharField(max_length=100, blank=True, default='')
    year = models.IntegerField(
        validators=[MinValueValidator(1990), MaxValueValidator(2035)],
        help_text="Model/Manufacturing year (e.g. 2026)"
    )
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Price in INR"
    )
    fuel_type = models.CharField(max_length=20, choices=FUEL_TYPE_CHOICES, default='Petrol')
    transmission = models.CharField(max_length=20, choices=TRANSMISSION_CHOICES, default='Automatic')
    body_type = models.CharField(max_length=30, choices=BODY_TYPE_CHOICES, default='SUV')
    mileage = models.CharField(max_length=50, blank=True, default='', help_text="e.g. 18.2 kmpl or 450 km range")
    engine = models.CharField(max_length=100, blank=True, default='', help_text="e.g. 1997 cc, 150 bhp")
    seating_capacity = models.IntegerField(default=5)
    description = models.TextField(blank=True, default='')
    features = models.JSONField(blank=True, default=list, help_text="List of feature bullet points")
    stock_status = models.CharField(
        max_length=30,
        choices=STOCK_STATUS_CHOICES,
        default='In Stock'
    )
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Vehicle'
        verbose_name_plural = 'Vehicles'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.year} {self.brand} {self.model} {self.variant}".strip()


class VehicleColor(models.Model):
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='colors'
    )
    name = models.CharField(max_length=50, help_text="e.g. Obsidian Black, Crimson Red")
    hex_code = models.CharField(max_length=20, default='#000000', help_text="e.g. #111827, #DC2626")

    class Meta:
        verbose_name = 'Vehicle Color'
        verbose_name_plural = 'Vehicle Colors'
        ordering = ['id']

    def __str__(self):
        return f"{self.vehicle.brand} {self.vehicle.model} - {self.name}"


class VehicleImage(models.Model):
    VIEW_TYPE_CHOICES = (
        ('front', 'Front'),
        ('side', 'Side'),
        ('rear', 'Rear'),
        ('interior', 'Interior'),
        ('other', 'Other'),
    )

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='images'
    )
    view_type = models.CharField(
        max_length=10,
        choices=VIEW_TYPE_CHOICES,
        default='front'
    )
    image = models.ImageField(upload_to='vehicles/', blank=True, null=True)
    image_url = models.CharField(max_length=1000, blank=True, default='', help_text="Image URL or relative path")
    is_primary = models.BooleanField(default=False)
    color = models.ForeignKey(
        VehicleColor,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='images'
    )

    class Meta:
        verbose_name = 'Vehicle Image'
        verbose_name_plural = 'Vehicle Images'
        ordering = ['-is_primary', 'view_type']

    def __str__(self):
        return f"{self.vehicle} - {self.view_type}"
