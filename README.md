# Fizzah Imtiaz — Personal Portfolio Website

Personal portfolio website built with React and Vite, containerized with Docker on Ubuntu Linux, published via Git terminal workflow, and deployed using GitHub Pages for the Operating Systems Lab OEL.

## Run Locally with Docker
docker build -t fizzah-portfolio .
docker run -d -p 8081:80 --name fizzah-portfolio-container fizzah-portfolio

Open http://localhost:8081 in your browser.
