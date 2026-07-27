# Use an official, stable Python runtime as a parent image
# INTERVIEW DEFENSE NOTE:
# Using python:3.11-slim (Debian-based) instead of Alpine reduces wheel compilation times 
# for C-dependent Python extensions (like cryptography or passlib) since Debian has pre-built 
# binaries, making container builds significantly faster.
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8000

# Set work directory
WORKDIR /backend

# Install system dependencies (build-essential for compiling any required C extensions)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt /backend/
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy project files
COPY . /backend/

# Expose port
EXPOSE 8000

# Command to run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
