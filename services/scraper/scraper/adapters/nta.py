from .generic_html import GenericHtmlAdapter


class NtaAdapter(GenericHtmlAdapter):
    def __init__(self):
        super().__init__("nta")
