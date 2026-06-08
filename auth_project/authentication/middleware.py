# middleware.py
class SetNewAccessTokenMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        #print(f"=== MIDDLEWARE START ===")
    
        # Initialize the token in META
        request.META['NEW_ACCESS_TOKEN'] = None
        #print(f"Set NEW_ACCESS_TOKEN to None in META")
        
        response = self.get_response(request)
        
        #print(f"=== MIDDLEWARE END ===")
        
        #print(f"NEW_ACCESS_TOKEN in META: {request.META.get('NEW_ACCESS_TOKEN')}")        
        new_access_token = request.META.get('NEW_ACCESS_TOKEN')
        if new_access_token:
            print("Setting cookie from META")
            response.set_cookie(
                    key='access_token',
                    value=new_access_token, 
                    httponly=True,
                    secure=True,           # False for localhost, True for HTTPS
                    samesite='None',        # 'None' needed for cross-site requests 
                )
        
        return response 