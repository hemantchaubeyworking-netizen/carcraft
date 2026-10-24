import django_filters
from .models import Vehicle


class VehicleFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    brand = django_filters.CharFilter(field_name='brand', lookup_expr='iexact')
    model = django_filters.CharFilter(field_name='model', lookup_expr='icontains')
    fuel_type = django_filters.CharFilter(field_name='fuel_type', lookup_expr='iexact')
    transmission = django_filters.CharFilter(field_name='transmission', lookup_expr='iexact')
    body_type = django_filters.CharFilter(field_name='body_type', lookup_expr='iexact')
    year = django_filters.NumberFilter(field_name='year')
    stock_status = django_filters.CharFilter(field_name='stock_status', lookup_expr='iexact')
    is_featured = django_filters.BooleanFilter(field_name='is_featured')
    color = django_filters.CharFilter(field_name='colors__name', lookup_expr='icontains')

    class Meta:
        model = Vehicle
        fields = [
            'brand',
            'model',
            'fuel_type',
            'transmission',
            'body_type',
            'year',
            'stock_status',
            'is_featured',
            'color',
        ]
