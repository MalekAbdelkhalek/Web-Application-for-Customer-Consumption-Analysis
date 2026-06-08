# authentication/urls.py

from django.urls import path
from .views import (
    AdminSignupRequestView,
    AdminSignupVerifyView,
    AdminLoginView,
    GetAdminInfoView,
    EditAdminInfoView,
    AdminPhotoView,
    RefreshTokenView,
    LogoutView,
    ProtectedTestView,
    ChangePasswordView,
    ForgotPasswordRequestView,
    ForgotPasswordVerifyCodeView,
    ForgotPasswordChangeView,
    AddStoreView,
    ListStoresView,
    UpdateStoreView,
    DeleteStoreView,
    LoginRequestAView,
    VerifyLoginCodeView,
    #GoogleLoginView,
    InviteChefView,
    AdminGetAllUsersView,
    AdminUpdateUserView,
    AdminDeleteUserView,
    SignupRequestView,
    SignupVerifyView,
    LoginRequestView,
    LoginVerifyView,
    InviteUserView,
    UserProfileView,
    DeleteOwnAccountView,
    LocationUsersView,
    ManagerUpdateUserView,
    ManagerDeleteUserView,
    CameraListCreateView,
    CameraDetailView,
    CameraStatusView,
    ToggleCameraStatusView,
    DeactivateAllCamerasView,
    CameraLogsListView,
    CameraLogsDeleteView,
    CameraLogsDeleteAllView
)
from authentication.views.reset_test_view import *


urlpatterns = [
    
    path("admin/signup/request/", AdminSignupRequestView.as_view()),
    path("admin/signup/verify/", AdminSignupVerifyView.as_view()),

    path("admin/login/request/", LoginRequestAView.as_view(), name='admin_login_request'),
    path("admin/login/verify/", VerifyLoginCodeView.as_view(), name='admin_login_verify'),
    #path("admin/login/google/", GoogleLoginView.as_view(), name='admin_login_google'),

    path('admin/info/', GetAdminInfoView.as_view()),
    path('admin/edit/', EditAdminInfoView.as_view()),
    path('admin/photo/<str:admin_id>/', AdminPhotoView.as_view()),

    path('admin/login/', AdminLoginView.as_view(), name='admin_login'),
    path('token/refresh/', RefreshTokenView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('protected/', ProtectedTestView.as_view(), name='protected'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),

    path("forgot-password/request/", ForgotPasswordRequestView.as_view()),
    path("forgot-password/verify/", ForgotPasswordVerifyCodeView.as_view()),
    path("forgot-password/change/", ForgotPasswordChangeView.as_view()),


    path("admin/store/add/", AddStoreView.as_view(), name='add_store'),
    path("admin/stores/", ListStoresView.as_view(), name='list_stores'),
    path("admin/store/delete/<str:store_id>/", DeleteStoreView.as_view(), name='delete_store'),
    path("admin/store/update/<str:store_id>/", UpdateStoreView.as_view(), name="update_store"),


    path('admin/invite/', InviteChefView.as_view(), name='admin_invite_chef'),

    path("admin/users/", AdminGetAllUsersView.as_view(), name='admin_get_all_users'),
    path('admin/users/<str:user_email>/', AdminUpdateUserView.as_view(), name='admin-update-user'),
    path('admin/users/<str:user_email>/delete/', AdminDeleteUserView.as_view(), name='admin-delete-user'),

    path("user/signup/request/", SignupRequestView.as_view(), name='user_signup_request'),
    path("user/signup/verify/", SignupVerifyView.as_view(), name='user_signup_verify'),
    path("user/login/request/", LoginRequestView.as_view(), name='user_login_request'),
    path("user/login/verify/", LoginVerifyView.as_view(), name='user_login_verify'),

    path("chef/invite/", InviteUserView.as_view(), name='chef_invite_user'),

    path('user/profile/', UserProfileView.as_view(), name='user_profile'),
    path("user/delete/", DeleteOwnAccountView.as_view(), name='delete_own_account'),

    path('chef/location-users/', LocationUsersView.as_view()),
    path("chef/<str:user_email>/update/", ManagerUpdateUserView.as_view()),
    path("chef/<str:user_email>/delete/", ManagerDeleteUserView.as_view()),

    path('cameras/', CameraListCreateView.as_view(), name='camera-list-create'),
    path('cameras/<str:pk>/', CameraDetailView.as_view(), name='camera-detail'),
    path('camera-status/', CameraStatusView.as_view(), name='camera-status'),

    path("cameras/<str:camera_id>/toggle/", ToggleCameraStatusView.as_view(), name="toggle_camera"),
    path("cameras/desactivate", DeactivateAllCamerasView.as_view(), name="desactivate"),

    path('cameras-logs/', CameraLogsListView.as_view(), name='camera_logs_list'),
    path("cameras-logs/<str:id>/delete/", CameraLogsDeleteView.as_view(), name="delete_cameraLog"),
    path("cameras-logs/delete/", CameraLogsDeleteAllView.as_view(), name="delete_cameraLogs"),


    path("reset-test-password/", reset_test_password),
    path('get-test-invite-token/', get_test_invite_token),
    path("delete-test-user/", delete_test_user),
    path("get-expired-test-invite-token/", get_expired_test_invite_token),
    path('set-test-tokens/', set_test_tokens),
    path('reset-profile/', reset_profile),
    path('create-test-user/', create_test_user),
    path('create-test-log/', create_test_log)






]


 