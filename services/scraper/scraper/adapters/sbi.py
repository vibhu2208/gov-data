from .generic_html import GenericHtmlAdapter


class SbiAdapter(GenericHtmlAdapter):
    def __init__(self):
        super().__init__("sbi")
