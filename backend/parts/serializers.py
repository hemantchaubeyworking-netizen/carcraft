from rest_framework import serializers
from .models import Part


class PartSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Part
        fields = [
            'id',
            'name',
            'brand',
            'category',
            'price',
            'stock',
            'description',
            'image',
            'image_url',
            'part_number',
            'compatibility',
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
            raise serializers.ValidationError("Price must be greater than zero.")
        return value
