package routes

import (
	"net/http"

	"fitmate/backend/handlers"
	"fitmate/backend/middleware"
)

func RegisterMatchesRoutes(mux *http.ServeMux, handler *handlers.MatchesHandler, auth *middleware.AuthMiddleware) {
	mux.HandleFunc("GET /matches", auth.RequireAuthAndRole(handler.GetMatches, 1, 2))
}
