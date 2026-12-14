package main

import (
	"fitmate/backend/database"
	"fitmate/backend/handlers"
	"fitmate/backend/middleware"
	"fitmate/backend/repositories"
	"fitmate/backend/routes"
	"fitmate/backend/services"
	"fitmate/backend/storage"
	"log"
	"net/http"
	"os"
)

func main() {
	db, err := database.Connect()
	if err != nil {
		log.Fatal(err)
	} else {
		log.Println("successfully connected to the database")
	}
	defer db.Close()

	if err := os.MkdirAll("uploads", 0755); err != nil {
		log.Fatal(err)
	}
	// Photos for the seed users in database/migrations/002_insert_test_data.sql.
	copied, err := storage.CopySeedImages("database/seed-images", "uploads")
	if err != nil {
		log.Fatal(err)
	}
	if copied > 0 {
		log.Printf("copied %d seed images to uploads", copied)
	}

	authRepository := repositories.NewAuthRepository(db)
	imageStorage := storage.NewImageStorage("uploads")
	authService := services.NewAuthService(authRepository, imageStorage)
	authHandler := handlers.NewAuthHandler(authService)
	authMiddleware, err := middleware.NewAuthMiddleware(os.Getenv("JWT_SECRET"))
	if err != nil {
		log.Fatal(err)
	}

	usersRepository := repositories.NewUsersRepository(db)
	usersService := services.NewUsersService(usersRepository, authRepository, imageStorage)
	usersHandler := handlers.NewUsersHandler(usersService, authService)

	athletesRepository := repositories.NewAthletesRepository(db)
	athletesService := services.NewAthletesService(athletesRepository, usersRepository)
	athletesHandler := handlers.NewAthletesHandler(athletesService)

	swipesRepository := repositories.NewSwipesRepository(db)
	swipesService := services.NewSwipesService(swipesRepository)
	swipesHandler := handlers.NewSwipesHandler(swipesService)

	matchesRepository := repositories.NewMatchesRepository(db)
	matchesService := services.NewMatchesService(matchesRepository)
	matchesHandler := handlers.NewMatchesHandler(matchesService)

	gymsRepository := repositories.NewGymsRepository(db)
	gymsService := services.NewGymsService(gymsRepository)
	gymsHandler := handlers.NewGymsHandler(gymsService)

	specializationsRepository := repositories.NewSpecializationsRepository(db)
	specializationsService := services.NewSpecializationsService(specializationsRepository)
	specializationsHandler := handlers.NewSpecializationsHandler(specializationsService)

	trainersRepository := repositories.NewTrainersRepository(db)
	trainersService := services.NewTrainersService(trainersRepository)
	trainersHandler := handlers.NewTrainersHandler(trainersService)

	reviewsRepository := repositories.NewReviewsRepository(db)
	reviewsService := services.NewReviewsService(reviewsRepository)
	reviewsHandler := handlers.NewReviewsHandler(reviewsService)

	mux := http.NewServeMux()
	routes.RegisterAuthRoutes(mux, authHandler)
	routes.RegisterUsersRoutes(mux, usersHandler, authMiddleware)
	routes.RegisterAthletesRoutes(mux, athletesHandler, authMiddleware)
	routes.RegisterSwipesRoutes(mux, swipesHandler, authMiddleware)
	routes.RegisterMatchesRoutes(mux, matchesHandler, authMiddleware)
	routes.RegisterGymsRoutes(mux, gymsHandler, authMiddleware)
	routes.RegisterSpecializationsRoutes(mux, specializationsHandler)
	routes.RegisterTrainersRoutes(mux, trainersHandler, authMiddleware)
	routes.RegisterReviewsRoutes(mux, reviewsHandler, authMiddleware)
	mux.Handle("/uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("uploads"))))

	log.Println("server running on :8080")

	err = http.ListenAndServe(":8080", mux)
	if err != nil {
		log.Fatal(err)
	}
}
