from django.contrib import admin
from .models import Part


@admin.register(Part)
class PartAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'brand', 'category', 'price', 'stock', 'created_at')
    list_filter = ('category', 'brand')
    search_fields = ('name', 'brand', 'category', 'description')
    ordering = ('-created_at',)
