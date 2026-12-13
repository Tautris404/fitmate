package storage

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
)

func CopySeedImages(sourceDirectory, uploadsDirectory string) (int, error) {
	entries, err := os.ReadDir(sourceDirectory)
	if err != nil {
		return 0, err
	}

	imagesDirectory := filepath.Join(uploadsDirectory, "images")
	if err := os.MkdirAll(imagesDirectory, 0755); err != nil {
		return 0, err
	}

	copied := 0
	for _, entry := range entries {
		name := entry.Name()
		if entry.IsDir() || !strings.HasPrefix(name, "test-user-") || !strings.HasSuffix(name, ".jpg") {
			continue
		}

		data, err := os.ReadFile(filepath.Join(sourceDirectory, name))
		if err != nil {
			return copied, err
		}
		destination := filepath.Join(imagesDirectory, name)
		file, err := os.OpenFile(destination, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
		if errors.Is(err, os.ErrExist) {
			continue
		}
		if err != nil {
			return copied, err
		}
		_, writeErr := file.Write(data)
		closeErr := file.Close()
		if writeErr != nil || closeErr != nil {
			os.Remove(destination)
			return copied, errors.Join(writeErr, closeErr)
		}
		copied++
	}
	return copied, nil
}
