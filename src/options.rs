//! The options object of `render()` and `toHtml()`.

use js_sys::{JsString, Object, Reflect};
use oxmark::oxlight::Transformer;
use oxmark::{HtmlStyle, Options, RawHtml};
use wasm_bindgen::{JsCast, JsValue};

/// How Mermaid fences are rendered.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum MermaidMode {
    Svg,
    Component,
    Off,
}

/// Everything read from the options object, with its defaults.
pub(crate) struct Settings {
    pub(crate) parse: Options,
    pub(crate) style: HtmlStyle,
    pub(crate) raw_html: RawHtml,
    pub(crate) sanitize: bool,
    pub(crate) dangerous_urls: bool,
    pub(crate) tagfilter: bool,
    pub(crate) unwrap: bool,
    pub(crate) mermaid: MermaidMode,
    pub(crate) id_prefix: Option<String>,
    /// The Shiki transformers of highlighted code blocks.
    pub(crate) transformers: Vec<Transformer>,
}

const SYNTAX_KEYS: [&str; 12] = [
    "tables",
    "strikethrough",
    "tasklists",
    "autolinks",
    "headingIds",
    "nestedHeadingIds",
    "footnotes",
    "components",
    "attributes",
    "frontmatter",
    "alerts",
    "html",
];

fn flag<'o>(parse: &'o mut Options, key: &str) -> Option<&'o mut bool> {
    Some(match key {
        "tables" => &mut parse.tables,
        "strikethrough" => &mut parse.strikethrough,
        "tasklists" => &mut parse.tasklists,
        "autolinks" => &mut parse.autolinks,
        "headingIds" => &mut parse.heading_ids,
        "nestedHeadingIds" => &mut parse.nested_heading_ids,
        "footnotes" => &mut parse.footnotes,
        "components" => &mut parse.components,
        "attributes" => &mut parse.attributes,
        "frontmatter" => &mut parse.frontmatter,
        "alerts" => &mut parse.alerts,
        "html" => &mut parse.html,
        _ => return None,
    })
}

pub(crate) fn type_error(message: impl AsRef<str>) -> JsValue {
    js_sys::TypeError::new(message.as_ref()).into()
}

fn boolean(key: &str, value: &JsValue) -> Result<bool, JsValue> {
    value
        .as_bool()
        .ok_or_else(|| type_error(format!("Option {key:?} must be a boolean")))
}

fn string(key: &str, value: &JsValue) -> Result<String, JsValue> {
    value
        .as_string()
        .ok_or_else(|| type_error(format!("Option {key:?} must be a string")))
}

fn choice<T: Copy>(key: &str, value: &JsValue, choices: &[(&str, T)]) -> Result<T, JsValue> {
    let value = string(key, value)?;
    choices
        .iter()
        .find(|(name, _)| *name == value)
        .map(|&(_, choice)| choice)
        .ok_or_else(|| {
            let names: Vec<_> = choices
                .iter()
                .map(|(name, _)| format!("{name:?}"))
                .collect();
            type_error(format!("Unknown {key} {value:?}: use {}", names.join(", ")))
        })
}

/// The names of `@shikijs/transformers` (`notation-diff`...), with or
/// without the `@shikijs/transformers:` prefix.
fn transformers(value: &JsValue) -> Result<Vec<Transformer>, JsValue> {
    let expected = || type_error("Option \"transformers\" must be an array of transformer names");
    if !js_sys::Array::is_array(value) {
        return Err(expected());
    }
    let mut out = Vec::new();
    for item in js_sys::Array::from(value).iter() {
        let name = item.as_string().ok_or_else(expected)?;
        let transformer = name.parse::<Transformer>().map_err(|_| {
            let names: Vec<_> = Transformer::ALL
                .iter()
                .map(|t| format!("{:?}", t.name()))
                .collect();
            type_error(format!(
                "Unknown transformer {name:?}: use {}",
                names.join(", ")
            ))
        })?;
        out.push(transformer);
    }
    Ok(out)
}

impl Settings {
    /// Comark syntax, safe HTML, Mermaid as inline SVG.
    pub(crate) fn new() -> Self {
        Settings {
            parse: Options::default(),
            style: HtmlStyle::Comark,
            raw_html: RawHtml::Escape,
            sanitize: true,
            dangerous_urls: false,
            tagfilter: true,
            unwrap: true,
            mermaid: MermaidMode::Svg,
            id_prefix: None,
            transformers: Vec::new(),
        }
    }

    /// Reads the options object. `highlighter` is read by the caller.
    /// Unknown keys and wrong types are a `TypeError`, so that a typo does
    /// not silently fall back to a default. `undefined` values are skipped.
    pub(crate) fn from_js(options: &JsValue) -> Result<Self, JsValue> {
        let mut s = Self::new();
        if options.is_undefined() || options.is_null() {
            return Ok(s);
        }
        let options: &Object = options
            .dyn_ref()
            .ok_or_else(|| type_error("The options must be an object"))?;
        // The preset first: the other syntax keys refine it.
        let preset = Reflect::get(options, &JsValue::from_str("preset"))?;
        if !preset.is_undefined() {
            s.parse = choice(
                "preset",
                &preset,
                &[
                    ("comark", Options::default as fn() -> Options),
                    ("gfm", Options::gfm),
                    ("commonmark", Options::commonmark),
                ],
            )?();
        }
        for key in Object::keys(options).iter() {
            let key: String = key.unchecked_into::<JsString>().into();
            let value = Reflect::get(options, &JsValue::from_str(&key))?;
            if value.is_undefined() {
                continue;
            }
            if let Some(slot) = flag(&mut s.parse, &key) {
                *slot = boolean(&key, &value)?;
                continue;
            }
            match key.as_str() {
                "preset" => {}
                "style" => {
                    s.style = choice(
                        "style",
                        &value,
                        &[
                            ("comark", HtmlStyle::Comark),
                            ("commonmark", HtmlStyle::CommonMark),
                        ],
                    )?
                }
                "rawHtml" => {
                    s.raw_html = choice(
                        "rawHtml",
                        &value,
                        &[
                            ("escape", RawHtml::Escape),
                            ("omit", RawHtml::Omit),
                            ("allow", RawHtml::Allow),
                        ],
                    )?
                }
                "sanitize" => s.sanitize = boolean(&key, &value)?,
                "dangerousUrls" => s.dangerous_urls = boolean(&key, &value)?,
                "tagfilter" => s.tagfilter = boolean(&key, &value)?,
                "unwrap" => s.unwrap = boolean(&key, &value)?,
                "mermaid" => {
                    s.mermaid = choice(
                        "mermaid",
                        &value,
                        &[
                            ("svg", MermaidMode::Svg),
                            ("component", MermaidMode::Component),
                            ("off", MermaidMode::Off),
                        ],
                    )?
                }
                "idPrefix" => {
                    let prefix = string(&key, &value)?;
                    let valid = !prefix.is_empty()
                        && prefix.len() <= 64
                        && prefix.starts_with(|c: char| c.is_ascii_alphabetic())
                        && prefix
                            .bytes()
                            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_');
                    if !valid {
                        return Err(type_error(
                            "idPrefix must be 1 to 64 ASCII letters, digits, - or _, starting with a letter",
                        ));
                    }
                    s.id_prefix = Some(prefix);
                }
                "transformers" => s.transformers = transformers(&value)?,
                other => {
                    return Err(type_error(format!(
                        "Unknown option {other:?}; the options are preset, {}, style, rawHtml, \
                         sanitize, dangerousUrls, tagfilter, unwrap, mermaid, idPrefix and \
                         transformers",
                        SYNTAX_KEYS.join(", ")
                    )))
                }
            }
        }
        Ok(s)
    }
}
