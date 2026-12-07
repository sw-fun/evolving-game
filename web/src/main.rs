//! The page's side of the game: what static/app.js calls.

mod sources;

use std::cell::RefCell;

use evolving_web::{Game, PROGRAM, PROGRAMS, SAVE};
use wasm_bindgen::prelude::*;

thread_local! {
    static GAME: RefCell<Option<Game>> = const { RefCell::new(None) };
}

fn with<T: Default>(f: impl FnOnce(&mut Game) -> T) -> T {
    GAME.with(|g| g.borrow_mut().as_mut().map(f).unwrap_or_default())
}

/// Start a program from its beginning: one of the page's programs by
/// name, or the first when it is not one of them. `kept` is what the
/// program kept on an earlier visit (the page stored it; empty for
/// none), given back for it to read.
#[wasm_bindgen]
pub fn start(program: &str, kept: &str) {
    // a panic's message kept for the page (in WebAssembly a panic ends
    // in a trap whose own message, "unreachable", says nothing)
    // The first panic is the one kept: a panic inside the program
    // leaves the game borrowed, so every later call panics too ("RefCell
    // already borrowed"), and that must not hide the first.
    sources::FAULT.with(|f| f.try_borrow_mut().map(|mut f| f.clear()).ok());
    std::panic::set_hook(Box::new(|p| {
        let said = p.to_string();
        sources::FAULT.with(|f| {
            f.try_borrow_mut()
                .map(|mut f| {
                    if f.is_empty() {
                        *f = said;
                    }
                })
                .ok()
        });
    }));
    let known = PROGRAMS.iter().any(|(p, _, _)| *p == program);
    let program = if known { program } else { PROGRAM };
    GAME.with(|g| *g.borrow_mut() = Some(Game::resume(program, 1, SAVE, kept)));
}

/// What the program has kept (its save), for the page to store.
#[wasm_bindgen]
#[must_use]
pub fn kept() -> String {
    with(|g| g.session().kept(SAVE))
}

/// Give the program an event's line: how many pictures it showed for it
/// (0: it never answered; a picture the same as the last counts), or -1
/// once the program has ended.
#[wasm_bindgen]
pub fn feed(line: &str) -> i32 {
    with(|g| {
        let before = g.session().pictures();
        g.feed(line);
        let shown = g.session().pictures().saturating_sub(before);
        if g.over() {
            -1
        } else {
            i32::try_from(shown).unwrap_or(i32::MAX)
        }
    })
}

/// The latest picture the program showed (SVG; its scene inside).
#[wasm_bindgen]
#[must_use]
pub fn picture() -> String {
    with(|g| g.session().picture())
}

/// The end of what the program has printed (its last 64 KB: the page
/// asks for it every tick, so the whole would be copied each time as
/// it grows), and the error it stopped on.
#[wasm_bindgen]
#[must_use]
pub fn printed() -> String {
    with(|g| {
        let all = g.session().printed();
        let mut from = all.len().saturating_sub(TAIL);
        while !all.is_char_boundary(from) {
            from += 1;
        }
        format!("{}{}", &all[from..], g.error())
    })
}

/// How much of what was printed the page is given.
const TAIL: usize = 64 * 1024;

fn main() {}
