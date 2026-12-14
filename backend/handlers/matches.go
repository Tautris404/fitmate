package handlers

import (
	"encoding/json"
	"log"
	"net/http"

	"fitmate/backend/middleware"
	"fitmate/backend/services"
)

type MatchesHandler struct {
	service *services.MatchesService
}

func NewMatchesHandler(service *services.MatchesService) *MatchesHandler {
	return &MatchesHandler{service: service}
}

func (h *MatchesHandler) GetMatches(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.UserIDFromContext(r.Context())
	if !ok || userID == 0 {
		w.Header().Set("WWW-Authenticate", "Bearer")
		http.Error(w, messageUnauthorized, http.StatusUnauthorized)
		return
	}
	matches, err := h.service.GetMatches(r.Context(), userID)
	if err != nil {
		log.Printf("failed to get matches: %v", err)
		http.Error(w, messageInternalServerError, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	if err := json.NewEncoder(w).Encode(matches); err != nil {
		log.Printf("failed to encode matches: %v", err)
	}
}
