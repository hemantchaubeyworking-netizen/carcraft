from rest_framework import serializers
from django.db import transaction
from .models import Order
from vehicles.models import Vehicle
from vehicles.serializers import VehicleSerializer
from parts.models import Part
from parts.serializers import PartSerializer


class OrderSerializer(serializers.ModelSerializer):
    vehicle_details = VehicleSerializer(source='vehicle', read_only=True)
    part_details = PartSerializer(source='part', read_only=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'customer',
            'customer_name',
            'customer_email',
            'customer_phone',
            'vehicle',
            'vehicle_details',
            'part',
            'part_details',
            'order_type',
            'quantity',
            'amount',
            'selected_color',
            'delivery_name',
            'delivery_phone',
            'delivery_address',
            'city',
            'pincode',
            'notes',
            'status',
            'payment_status',
            'razorpay_order_id',
            'razorpay_payment_id',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'order_number',
            'customer',
            'status',
            'payment_status',
            'razorpay_order_id',
            'razorpay_payment_id',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):
        vehicle = attrs.get('vehicle')
        part = attrs.get('part')
        order_type = attrs.get('order_type', 'vehicle')

        if not vehicle and not part:
            raise serializers.ValidationError("An order must contain either a vehicle or a part.")

        if vehicle:
            if vehicle.stock_status in ('SOLD', 'Sold', 'Out of Stock'):
                raise serializers.ValidationError({"vehicle": "This vehicle is already sold / out of stock."})

        if part:
            quantity = attrs.get('quantity', 1)
            if part.stock < quantity:
                raise serializers.ValidationError({"quantity": f"Insufficient stock. Available: {part.stock}"})

        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        customer = request.user if request else validated_data.get('customer')
        validated_data['customer'] = customer

        # Auto-compute amount if not passed
        if 'amount' not in validated_data or not validated_data['amount']:
            if validated_data.get('vehicle'):
                validated_data['amount'] = validated_data['vehicle'].price
            elif validated_data.get('part'):
                qty = validated_data.get('quantity', 1)
                validated_data['amount'] = validated_data['part'].price * qty

        with transaction.atomic():
            order = super().create(validated_data)
        return order
