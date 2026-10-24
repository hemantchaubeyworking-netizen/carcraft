from decimal import Decimal
from django.db import models
from django.core.validators import MinValueValidator


class Part(models.Model):
    CATEGORY_CHOICES = (
        ('Engine', 'Engine & Drivetrain'),
        ('Brakes', 'Brake Systems'),
        ('Suspension', 'Suspension & Steering'),
        ('Electrical', 'Electrical & Lighting'),
        ('Tires', 'Tires & Wheels'),
        ('Interior', 'Interior & Comfort'),
        ('Exterior', 'Exterior & Body'),
        ('Accessories', 'Car Accessories'),
    )

    name = models.CharField(max_length=200)
    brand = models.CharField(max_length=100)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Accessories')
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Price in INR"
    )
    stock = models.IntegerField(default=10)
    description = models.TextField(blank=True, default='')
    image = models.ImageField(upload_to='parts/', null=True, blank=True)
    image_url = models.CharField(max_length=500, blank=True, default='')
    part_number = models.CharField(max_length=100, blank=True, default='')
    compatibility = models.CharField(max_length=250, blank=True, default='Universal / Multi-model')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Part'
        verbose_name_plural = 'Parts'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.brand}) - ₹{self.price}"
