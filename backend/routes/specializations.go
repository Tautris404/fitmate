package routes

import (
	"net/http"

	"fitmate/backend/handlers"
)

func RegisterSpecializationsRoutes(mux *http.ServeMux, handler *handlers.SpecializationsHandler) {
	mux.HandleFunc("GET /specializations", handler.GetSpecializations)
}
