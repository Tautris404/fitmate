package routes

import (
	"net/http"

	"fitmate/backend/handlers"
)

func RegisterAuthRoutes(
	mux *http.ServeMux,
	handler *handlers.AuthHandler,
) {
	mux.HandleFunc("POST /auth/register", handler.Register)
	mux.HandleFunc("POST /auth/login", handler.Login)
	mux.HandleFunc("POST /auth/refresh", handler.Refresh)
	mux.HandleFunc("POST /auth/logout", handler.Logout)
}
