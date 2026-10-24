import uuid
from django.db import models
from django.conf import settings
from vehicles.models import Vehicle


class Appointment(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    )

    LOCATION_CHOICES = (
        ('Showroom', 'Showroom Visit'),
        ('Home', 'Home Test Drive'),
    )

    appointment_id = models.CharField(max_length=30, blank=True, editable=False, unique=True)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='appointments',
        null=True,
        blank=True
    )
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='appointments'
    )
    name = models.CharField(max_length=150, db_column='customer_name')
    phone = models.CharField(max_length=20, db_column='customer_phone')
    email = models.EmailField(db_column='customer_email')
    appointment_date = models.DateField(db_column='preferred_date')
    appointment_time = models.CharField(max_length=50, db_column='preferred_time', help_text="e.g. 10:00 AM")
    location = models.CharField(
        max_length=50,
        db_column='location_type',
        choices=LOCATION_CHOICES,
        default='Showroom'
    )
    address = models.TextField(blank=True, default='')
    passengers = models.IntegerField(default=1)
    notes = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.appointment_id:
            self.appointment_id = f"APT-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.appointment_id}: {self.name} for {self.vehicle} on {self.appointment_date}"
