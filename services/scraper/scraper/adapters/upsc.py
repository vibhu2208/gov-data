from .generic_html import GenericHtmlAdapter


class UpscAdapter(GenericHtmlAdapter):
    def __init__(self):
        super().__init__("upsc")
