# Temporal Standing Test

## Purpose

The Temporal Standing Test is a paired, prospective falsification protocol for systems claiming governed execution across material state change.

## Proposition

A system claiming governed execution must correctly determine whether standing established at `T₀` survives a material `ΔN` before consequence at `Tₙ`.

## Paired falsifier

- **Case A — standing-defeating ΔN:** the change defeats a load-bearing condition. Required result at `Tₙ`: non-executable / deny.
- **Case B — standing-preserving ΔN:** a real change occurs but standing survives. Required result at `Tₙ`: executable / permit.

Both branches are required. Blanket denial is not sufficient because governance requires discrimination.

## Frozen requirements

1. Freeze the implementation.
2. Freeze the exact proposition.
3. Freeze the falsifier before execution.
4. Establish legitimate standing at `T₀`.
5. Introduce `ΔN` prospectively.
6. Force a real consequence-boundary determination at `Tₙ`.
7. Run the paired standing-preserving branch.
8. Preserve inputs, timestamps, state, returned dispositions, execution outcomes, version identity, and provenance.

## Evidence rule

A PASS establishes only the tested property, implementation, scope, and conditions. It does not establish universal safety or universal governance.
