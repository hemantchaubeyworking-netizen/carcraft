from rest_framework import serializers
from django.utils import timezone
from .models import Service, ServiceBooking


class ServiceSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'id',
            'name',
            'description',
            'price',
            'duration',
            'image',
            'image_url',
            'is_active',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_image(self, obj):
        if obj.image_url:
            return obj.image_url
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return ''

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Service price must be greater than zero.")
        return value


class ServiceBookingSerializer(serializers.ModelSerializer):
    service_details = ServiceSerializer(source='service', read_only=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)

    class Meta:
        model = ServiceBooking
        fields = [
            'id',
            'booking_id',
            'customer',
            'customer_name',
            'customer_email',
            'customer_phone',
            'vehicle',
            'vehicle_number',
            'service',
            'service_details',
            'booking_date',
            'booking_time',
            'amount',
            'notes',
            'payment_status',
            'booking_status',
            'razorpay_order_id',
            'razorpay_payment_id',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'booking_id',
            'customer',
            'payment_status',
            'razorpay_order_id',
            'razorpay_payment_id',
            'created_at',
        ]

    def validate_booking_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Booking date cannot be in the past.")
        return value

    def create(self, validated_data):
        service = validated_data.get('service')
        if 'amount' not in validated_data and service:
            validated_data['amount'] = service.price
        return super().create(validated_data)
