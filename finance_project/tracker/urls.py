from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TransactionViewSet,
    BudgetViewSet,
    predict_expense,
    budget_summary
)

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet)
router.register(r'budgets', BudgetViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('predict/', predict_expense, name='predict-expense'),
    path('budget-summary/', budget_summary, name='budget-summary'),
]