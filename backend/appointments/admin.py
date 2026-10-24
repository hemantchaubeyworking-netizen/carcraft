from django.contrib import admin
from .models import Appointment


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'name',
        'phone',
        'email',
        'vehicle',
        'appointment_date',
        'appointment_time',
        'location',
        'status',
        'created_at',
    )
    list_filter = ('status', 'appointment_date', 'location')
    search_fields = ('name', 'phone', 'email', 'vehicle__brand', 'vehicle__model')
    ordering = ('-appointment_date', '-appointment_time')
