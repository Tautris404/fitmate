package handlers

import (
	"encoding/json"
	"log"
	"net/http"

	"fitmate/backend/services"
)

type SpecializationsHandler struct {
	service *services.SpecializationsService
}

func NewSpecializationsHandler(service *services.SpecializationsService) *SpecializationsHandler {
	return &SpecializationsHandler{service: service}
}

func (h *SpecializationsHandler) GetSpecializations(w http.ResponseWriter, r *http.Request) {
	specializations, err := h.service.GetSpecializations(r.Context())
	if err != nil {
		log.Printf("failed to get specializations: %v", err)
		http.Error(w, messageInternalServerError, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(specializations); err != nil {
		log.Printf("failed to encode specializations: %v", err)
	}
}
