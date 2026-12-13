package routes

import (
	"net/http"

	"fitmate/backend/handlers"
	"fitmate/backend/middleware"
)

func RegisterGymsRoutes(
	mux *http.ServeMux,
	handler *handlers.GymsHandler,
	authMiddleware *middleware.AuthMiddleware,
) {
	mux.HandleFunc("GET /gyms", authMiddleware.OptionalAuth(handler.GetGyms))
	mux.HandleFunc("GET /gyms/{id}", handler.GetGymByID)
	mux.HandleFunc("GET /gyms/{id}/trainers", authMiddleware.RequireAuthAndRole(handler.GetGymTrainers, 1, 2))
	mux.HandleFunc("POST /gyms", authMiddleware.RequireAuthAndRole(handler.CreateGym, 3))
	mux.HandleFunc("PUT /gyms/{id}", authMiddleware.RequireAuthAndRole(handler.UpdateGym, 3))
	mux.HandleFunc("DELETE /gyms/{id}", authMiddleware.RequireAuthAndRole(handler.DeleteGym, 3))
}
