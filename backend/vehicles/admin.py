from django.contrib import admin
from .models import Vehicle, VehicleColor, VehicleImage


class VehicleColorInline(admin.TabularInline):
    model = VehicleColor
    extra = 1


class VehicleImageInline(admin.TabularInline):
    model = VehicleImage
    extra = 1


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'brand',
        'model',
        'variant',
        'year',
        'price',
        'fuel_type',
        'transmission',
        'body_type',
        'stock_status',
        'is_featured',
        'created_at',
    )
    list_filter = (
        'brand',
        'fuel_type',
        'transmission',
        'body_type',
        'stock_status',
        'is_featured',
        'year',
    )
    search_fields = ('brand', 'model', 'variant', 'description')
    ordering = ('-created_at',)
    inlines = [VehicleColorInline, VehicleImageInline]


@admin.register(VehicleColor)
class VehicleColorAdmin(admin.ModelAdmin):
    list_display = ('id', 'vehicle', 'name', 'hex_code')
    list_filter = ('vehicle__brand',)
    search_fields = ('name', 'vehicle__brand', 'vehicle__model')


@admin.register(VehicleImage)
class VehicleImageAdmin(admin.ModelAdmin):
    list_display = ('id', 'vehicle', 'view_type', 'color', 'is_primary')
    list_filter = ('view_type', 'is_primary', 'vehicle__brand')
    search_fields = ('vehicle__brand', 'vehicle__model')
