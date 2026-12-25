class ServiceError(Exception):
    """A rejected request. `status` is the HTTP status the API layer should use."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status
