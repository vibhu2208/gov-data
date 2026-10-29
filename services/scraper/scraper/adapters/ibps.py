from .generic_html import GenericHtmlAdapter


class IbpsAdapter(GenericHtmlAdapter):
    def __init__(self):
        super().__init__("ibps")
