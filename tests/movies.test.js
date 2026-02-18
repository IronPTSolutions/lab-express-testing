import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import Movie from "../models/movie.model.js";

describe("API de Movies - CRUD completo", () => {
  // ============================================
  // CREATE - POST /api/movies
  // ============================================
  describe("POST /api/movies", () => {
    it("debería crear una película correctamente", async () => {
      // TODO: Enviar un POST a /api/movies con datos válidos
      // Verificar que la respuesta tiene status 201
      // Verificar que el body contiene los datos enviados y un _id
      // Verificar que la película se guardó en la base de datos
      const movie = {
        _id: "6994c416c8bb701ceec886e3",
        title: "Interstellar",
        director: "Christopher Nolan",
        year: 2025,
        genre: "Science-fiction",
        rating: 9.8
      }

      const response = await request(app)
        .post("/api/movies")
        .send(movie)
        .expect(201);

      const film = await Movie.findById(response.body._id);

      expect(response.body._id).toBe("6994c416c8bb701ceec886e3");
      expect(response.body.title).toBe("Interstellar");
      expect(response.body.director).toBe("Christopher Nolan");
      expect(response.body.year).toBe(2025);
      expect(response.body.genre).toBe("Science-fiction");
      expect(response.body.rating).toBe(9.8);
      expect(film).not.toBeNull();
    });

    it("debería devolver 400 si falta el título", async () => {
      // TODO: Enviar un POST sin el campo "title"
      // Verificar que la respuesta tiene status 400
      // Verificar que el body contiene errores de validación (ej: response.body.title)
      const movie = {
        title: "",
        director: "Christopher Nolan",
        year: 2025,
        genre: "Science-fiction",
        rating: 9.8
      }

      const response = await request(app)
        .post("/api/movies")
        .send(movie)
        .expect(400);

      expect(response.body.title.name).toBe("ValidatorError");
    });

    it("debería devolver 400 si falta el director", async () => {
      // TODO: Enviar un POST sin el campo "director"
      // Verificar que la respuesta tiene status 400
      // Verificar que el body contiene errores de validación (ej: response.body.director)
      const movie = {
        title: "Interstellar",
        director: "",
        year: 2025,
        genre: "Science-fiction",
        rating: 9.8
      }

      const response = await request(app)
        .post("/api/movies")
        .send(movie)
        .expect(400);
      
      expect(response.body.director.name).toBe("ValidatorError");
    });

    // BONUS: Escribe un test que verifique que el rating no puede ser mayor a 10
    it("debería ser inferior a 10", async () => {
      const movie = {
        _id: "6994c416c8bb701ceec886e3",
        title: "Interstellar",
        director: "Christopher Nolan",
        year: 2025,
        genre: "Science-fiction",
        rating: 11
      }

      const response = await request(app)
        .post("/api/movies")
        .send(movie)
        .expect(400);
      
      expect(response.body.rating.name).toBe("ValidatorError");
    })
  });

  // ============================================
  // READ ALL - GET /api/movies
  // ============================================
  describe("GET /api/movies", () => {
    it("debería devolver un array con las películas existentes", async () => {
      // TODO: Hacer GET a /api/movies
      // Verificar que la respuesta tiene status 200
      // Verificar que el body es un array
      const response = await request(app)
        .get("/api/movies")
        .expect(200);

      expectTypeOf(response.body).toBeArray();
    });
  });

  // ============================================
  // READ ONE - GET /api/movies/:id
  // ============================================
  describe("GET /api/movies/:id", () => {
    it("debería devolver una película por su ID", async () => {
      // TODO: Crear una película directamente en la BDD con Movie.create()
      // Hacer GET a /api/movies/:id con el ID de la película creada
      // Verificar que la respuesta tiene status 200
      // Verificar que el body contiene los datos correctos
      const movie = {
        title: "El viaje de Chihiro",
        director: "Hayao Miyazaki",
        year: 2004,
        genre: "Animation",
        rating: 10
      }

      const { _id: id } = await Movie.create(movie);
      const response = await request(app)
        .get(`/api/movies/${id}`)
        .expect(200)
    });

    it("debería devolver 404 si la película no existe", async () => {
      // TODO: Hacer GET con un ID válido pero inexistente (ej: '64f1a2b3c4d5e6f7a8b9c0d1')
      // Verificar que la respuesta tiene status 404
      // Verificar que el mensaje es 'Película no encontrada'
      const id = "64f1a2b3c4d5e6f7a8b9c0d1";
      const response = await request(app)
        .get(`/api/movies/${id}`)
        .expect(404)

      expect(response.body.message).toBe("Película no encontrada");
    });
  });

  // ============================================
  // UPDATE - PATCH /api/movies/:id
  // ============================================
  describe("PATCH /api/movies/:id", () => {
    it("debería actualizar parcialmente una película existente", async () => {
      // TODO: Crear una película en la BDD
      // Enviar PATCH con solo algunos campos modificados
      // Verificar status 200
      // Verificar que los campos enviados se actualizaron
      // Verificar que los campos NO enviados mantienen su valor original
      
      const movie = await Movie.create({
        title: "El viaje de Chihiro",
        director: "Hayao Miyazaki",
        year: 2004,
        genre: "Animation",
        rating: 10
      });

      const response = await request(app)
        .patch(`/api/movies/${movie._id}`)
        .send({ year: 2005, rating: 8.5 })
        .expect(200);

      // Verificamos campos actualizados
      expect(response.body.year).toBe(2005);
      expect(response.body.rating).toBe(8.5);

      // Verificamos campos no modificados
      expect(response.body.title).toBe("El viaje de Chihiro");
      expect(response.body.director).toBe("Hayao Miyazaki");
      expect(response.body.genre).toBe("Animation");
      
    });
    
    it("debería devolver 404 si la película a actualizar no existe", async () => {
      // TODO: Enviar PATCH a un ID inexistente
      // Verificar status 404
      const response = await request(app)
        .patch(`/api/movies/6994c416c8bb701ceec886e1`)
        .send({ year: 2005, rating: 8.5 })
        .expect(404);
        
      expect(response.body.message).toBe("Película no encontrada");
      
    });
  });

  // ============================================
  // DELETE - DELETE /api/movies/:id
  // ============================================
  describe("DELETE /api/movies/:id", () => {
    it("debería eliminar una película existente", async () => {
      // TODO: Crear una película en la BDD
      // Enviar DELETE a /api/movies/:id
      // Verificar status 204
      // Verificar que la película ya NO existe en la BDD
      const movie = await Movie.create({
        title: "Lady in Water",
        director: "M. Night Shyamalan",
        year: 2010,
        genre: "Fantasy",
        rating: 8
      });

      const response = await request(app)
        .delete(`/api/movies/${movie._id}`)
        .expect(204);

      const storedMovie = await Movie.findById(movie._id);
      expect(storedMovie).toBeNull();
    });

    it("debería devolver 404 si la película a eliminar no existe", async () => {
      // TODO: Enviar DELETE a un ID inexistente
      // Verificar status 404
      const response = await request(app)
        .delete(`/api/movies/6994c416c8bb701ceec886e1`)
        .expect(404);
    });
  });

  // ============================================
  // BONUS: Flujo completo CRUD
  // ============================================
  describe("Flujo completo CRUD", () => {
    it("debería crear, leer, actualizar y eliminar una película", async () => {
      // TODO (BONUS): Implementar el flujo completo en un solo test
      // 1. POST - Crear una película → verificar 201
      // 2. GET  - Leer la película creada → verificar 200 y datos correctos
      // 3. PATCH - Actualizar el título → verificar 200 y cambio aplicado
      // 4. DELETE - Eliminar la película → verificar 204
      // 5. GET  - Intentar leer la película eliminada → verificar 404
      const film = {
        title: "Final Girls",
        director: "Unknown",
        year: 2015,
        genre: "Comedy",
        rating: 7
      };
      
      const response1 = await request(app)
        .post("/api/movies/")
        .send(film)
        .expect(201);

      const {_id: id } = response1.body;
      const response2 = await request(app)
        .get(`/api/movies/${id}`)
        .expect(200);

      expect(response2.body.title).toBe("Final Girls");
      expect(response2.body.director).toBe("Unknown");
      expect(response2.body.year).toBe(2015);
      expect(response2.body.genre).toBe("Comedy");
      expect(response2.body.rating).toBe(7);

      const newTitle = { title: "New Final Girls"};
      
      await request(app)
        .patch(`/api/movies/${id}`)
        .send(newTitle)
        .expect(200);

      const storedMovie = await Movie.findById(id);
      expect(storedMovie.title).toBe("New Final Girls");

      await request(app)
        .delete(`/api/movies/${id}`)
        .expect(204);

      await request(app)
        .get(`/api/movies/${id}`)
        .expect(404);
      
    });
  });
});
