from rest_framework import serializers
from django.utils import timezone
from .models import Appointment
from vehicles.serializers import VehicleSerializer


class AppointmentSerializer(serializers.ModelSerializer):
    vehicle_details = VehicleSerializer(source='vehicle', read_only=True)
    customer_email = serializers.EmailField(source='customer.email', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id',
            'appointment_id',
            'customer',
            'customer_email',
            'vehicle',
            'vehicle_details',
            'name',
            'phone',
            'email',
            'appointment_date',
            'appointment_time',
            'location',
            'address',
            'passengers',
            'notes',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'appointment_id', 'customer', 'created_at']

    def validate_appointment_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Appointment date cannot be in the past.")
        return value

    def validate_passengers(self, value):
        if value < 1:
            raise serializers.ValidationError("Passengers must be at least 1.")
        return value

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            validated_data['customer'] = request.user
            if not validated_data.get('name'):
                validated_data['name'] = request.user.name
            if not validated_data.get('email'):
                validated_data['email'] = request.user.email
            if not validated_data.get('phone') and request.user.phone:
                validated_data['phone'] = request.user.phone
        return super().create(validated_data)
