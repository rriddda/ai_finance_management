from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum
from datetime import datetime, date

from .models import Transaction, Budget
from .serializers import TransactionSerializer, BudgetSerializer
from .ml_models.expense_classifier import predict_category

import pandas as pd
from sklearn.linear_model import LinearRegression


# ======================================
# TRANSACTION VIEWSET
# ======================================
class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all().order_by('-date')
    serializer_class = TransactionSerializer

    def perform_create(self, serializer):
        description = self.request.data.get('description', '')
        category = predict_category(description)

        # Save transaction with predicted category
        transaction = serializer.save(category=category)

        # Budget check only for expense
        if transaction.type == 'expense':
            current_month = date.today().replace(day=1)

            budget = Budget.objects.filter(
                category=category,
                month=current_month
            ).first()

            if budget:
                total_spent = Transaction.objects.filter(
                    category=category,
                    type='expense',
                    date__month=current_month.month,
                    date__year=current_month.year
                ).aggregate(Sum('amount'))['amount__sum'] or 0

                if total_spent > budget.monthly_limit:
                    print(f"⚠ Budget Exceeded for {category}")


# ======================================
# BUDGET VIEWSET
# ======================================
class BudgetViewSet(viewsets.ModelViewSet):
    queryset = Budget.objects.all()
    serializer_class = BudgetSerializer


# ======================================
# AI: PREDICT FUTURE EXPENSE
# ======================================
@api_view(['GET'])
def predict_expense(request):
    transactions = Transaction.objects.filter(
        type='expense'
    ).order_by('date')

    if transactions.count() < 2:
        return Response({
            "error": "Not enough data for prediction"
        })

    data = []
    for t in transactions:
        data.append([t.date.toordinal(), float(t.amount)])

    df = pd.DataFrame(data, columns=["date", "amount"])

    X = df[["date"]]
    y = df["amount"]

    model = LinearRegression()
    model.fit(X, y)

    # Predict 30 days ahead
    next_date = [[datetime.now().toordinal() + 30]]
    prediction = model.predict(next_date)[0]

    return Response({
        "predicted_expense_next_month": round(float(prediction), 2)
    })


# ======================================
# BUDGET SUMMARY API
# ======================================
@api_view(['GET'])
def budget_summary(request):
    current_month = date.today().replace(day=1)
    budgets = Budget.objects.filter(month=current_month)

    summary = []

    for budget in budgets:
        total_spent = Transaction.objects.filter(
            category=budget.category,
            type='expense',
            date__month=current_month.month,
            date__year=current_month.year
        ).aggregate(Sum('amount'))['amount__sum'] or 0

        remaining = float(budget.monthly_limit) - float(total_spent)

        summary.append({
            "category": budget.category,
            "monthly_limit": budget.monthly_limit,
            "total_spent": total_spent,
            "remaining_budget": remaining,
            "status": "Exceeded" if remaining < 0 else "Within Limit"
        })

    return Response(summary)