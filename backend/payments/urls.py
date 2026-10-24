from django.urls import path
from .views import CreatePaymentOrderView, VerifyPaymentView, PaymentListView

urlpatterns = [
    path('', PaymentListView.as_view(), name='payment-list'),
    path('create-order/', CreatePaymentOrderView.as_view(), name='payment-create-order'),
    path('verify/', VerifyPaymentView.as_view(), name='payment-verify'),
]
