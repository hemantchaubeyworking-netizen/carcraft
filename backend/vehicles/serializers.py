from rest_framework import serializers
from .models import Vehicle, VehicleColor, VehicleImage


class VehicleColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleColor
        fields = ['id', 'name', 'hex_code']


class VehicleImageSerializer(serializers.ModelSerializer):
    color_id = serializers.PrimaryKeyRelatedField(
        source='color',
        queryset=VehicleColor.objects.all(),
        required=False,
        allow_null=True
    )
    color_name = serializers.CharField(source='color.name', read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = VehicleImage
        fields = [
            'id',
            'image',
            'image_url',
            'view_type',
            'color_id',
            'color_name',
            'is_primary',
        ]

    def get_image(self, obj):
        if obj.image_url:
            return obj.image_url
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return ''


class VehicleSerializer(serializers.ModelSerializer):
    images = VehicleImageSerializer(many=True, read_only=True)
    colors = VehicleColorSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicle
        fields = [
            'id',
            'brand',
            'model',
            'variant',
            'year',
            'price',
            'fuel_type',
            'transmission',
            'body_type',
            'mileage',
            'engine',
            'seating_capacity',
            'description',
            'features',
            'stock_status',
            'is_featured',
            'images',
            'colors',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Vehicle price must be greater than zero.")
        return value

    def validate_year(self, value):
        if value < 1990 or value > 2035:
            raise serializers.ValidationError("Vehicle year must be between 1990 and 2035.")
        return value


class VehicleImageUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleImage
        fields = ['id', 'vehicle', 'image', 'image_url', 'view_type', 'color', 'is_primary']
