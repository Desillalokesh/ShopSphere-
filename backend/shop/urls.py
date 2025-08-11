from django.urls import path
from . import views

urlpatterns = [

    path('auth/register/', views.UserRegistrationView.as_view(), name='user_register'),
    path('auth/login/', views.UserLoginView.as_view(), name='user_login'),
    path('auth/logout/', views.UserLogoutView.as_view(), name='user_logout'),

    path('user/profile/', views.UserProfileView.as_view(), name='user_profile'),
    path('user/change-password/', views.ChangePasswordView.as_view(), name='change_password'),

    path('categories/', views.CategoryListCreateView.as_view(), name='category_list_create'),
    path('categories/<int:pk>/', views.CategoryDetailView.as_view(), name='category_detail'),
    
    path('products/', views.ProductListCreateView.as_view(), name='product_list_create'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='product_detail'),

    path('cart/', views.CartView.as_view(), name='cart'),
    path('cart/add/', views.AddToCartView.as_view(), name='add_to_cart'),
    path('cart/item/<int:item_id>/update/', views.UpdateCartItemView.as_view(), name='update_cart_item'),
    path('cart/item/<int:item_id>/remove/', views.RemoveFromCartView.as_view(), name='remove_from_cart'),

    path('orders/', views.OrderListCreateView.as_view(), name='order_list_create'),
    path('orders/<int:pk>/', views.OrderDetailView.as_view(), name='order_detail'),

    path('feedback/', views.FeedbackListCreateView.as_view(), name='feedback_list_create'),

    path('carousel/', views.CarouselListView.as_view(), name='carousel_list'),

    path('admin/dashboard/', views.AdminDashboardView.as_view(), name='admin_dashboard'),
    path('admin/statistics/', views.admin_statistics, name='admin_statistics'),

    path('admin/orders/', views.AdminOrderListView.as_view(), name='admin_order_list'),
    path('admin/orders/<int:order_id>/', views.AdminOrderDetailView.as_view(), name='admin_order_detail'),

    path('admin/users/', views.AdminUserListView.as_view(), name='admin_user_list'),
    path('admin/users/<int:user_id>/', views.AdminUserDetailView.as_view(), name='admin_user_detail'),

    path('admin/feedback/', views.AdminFeedbackListView.as_view(), name='admin_feedback_list'),
    path('admin/feedback/<int:feedback_id>/', views.AdminFeedbackDetailView.as_view(), name='admin_feedback_detail'),

    path('admin/carousel/', views.AdminCarouselListCreateView.as_view(), name='admin_carousel_list_create'),
    path('admin/carousel/<int:pk>/', views.AdminCarouselDetailView.as_view(), name='admin_carousel_detail'),
]