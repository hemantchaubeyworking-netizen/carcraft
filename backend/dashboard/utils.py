from datetime import datetime, date, time, timedelta
from django.utils import timezone


def get_date_range_from_request(request):
    """
    Parses period or custom start_date/end_date from query parameters using standard library datetime.
    Supported periods: today, week, month, last_month, year, custom
    """
    period = request.query_params.get('period', '').lower()
    start_date_str = request.query_params.get('start_date')
    end_date_str = request.query_params.get('end_date')

    now = timezone.now()
    today = now.date()

    if start_date_str and end_date_str:
        try:
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
            end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
            start_dt = timezone.make_aware(datetime.combine(start_date, time.min))
            end_dt = timezone.make_aware(datetime.combine(end_date, time.max))
            return start_dt, end_dt
        except ValueError:
            pass

    if period == 'today':
        start_dt = timezone.make_aware(datetime.combine(today, time.min))
        end_dt = timezone.make_aware(datetime.combine(today, time.max))
    elif period == 'week':
        start_week = today - timedelta(days=today.weekday())
        start_dt = timezone.make_aware(datetime.combine(start_week, time.min))
        end_dt = now
    elif period == 'month':
        start_month = today.replace(day=1)
        start_dt = timezone.make_aware(datetime.combine(start_month, time.min))
        end_dt = now
    elif period == 'last_month':
        first_of_this_month = today.replace(day=1)
        last_month_end = first_of_this_month - timedelta(days=1)
        last_month_start = last_month_end.replace(day=1)
        start_dt = timezone.make_aware(datetime.combine(last_month_start, time.min))
        end_dt = timezone.make_aware(datetime.combine(last_month_end, time.max))
    elif period == 'year':
        start_year = today.replace(month=1, day=1)
        start_dt = timezone.make_aware(datetime.combine(start_year, time.min))
        end_dt = now
    else:
        # Default: all time
        start_dt = None
        end_dt = None

    return start_dt, end_dt
