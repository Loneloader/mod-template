-- Wait Mod - Bloco de espera para testar wait/bloqueio
log("=== Wait Mod started ===")

vantas.blocks.register({
    id = "wait_test",
    name = "Esperar (Teste)",
    category = "control",
    description = "Espera por segundos (bloqueante) - Usando campo WAIT",
    fields = {
        vantas.field.wait("seconds", "Segundos", 1),
    }
}, [[
    local sec = tonumber(params.seconds) or 1
    toast("Esperando " .. sec .. " segundos...")
]])

log("=== Wait Mod finished ===")
toast("Wait Mod loaded! Bloco de espera disponível.")
