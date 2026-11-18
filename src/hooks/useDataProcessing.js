export const useDataProcessing = (apiData = []) => {
    const emotionCounts = {};
    const emotionCountsByPeriod = {};
    const behaviorCounts = {};

    const agora = new Date();
    const hojeStrLocal = agora.toDateString();
    const hojeStrUTC = agora.toISOString().slice(0, 10);
    const limite7DiasMs = 7 * 24 * 60 * 60 * 1000;

    apiData.forEach((evento) => {
        const emocao = evento.expressao_dominante || "indefinido";
        const comportamento = evento.comportamento || "indefinido";

        emotionCounts[emocao] = (emotionCounts[emocao] || 0) + 1;
        behaviorCounts[comportamento] = (behaviorCounts[comportamento] || 0) + 1;

        if (!emotionCountsByPeriod[emocao]) {
            emotionCountsByPeriod[emocao] = {
                "Hoje": 0,
                "Últimos 7 dias": 0,
                "Este Mês": 0,
            };
        }

        if (evento.timestamp) {
            const dataEvento = new Date(evento.timestamp);
            if (!isNaN(dataEvento.getTime())) {
                const eventoStrUTC = dataEvento.toISOString().slice(0, 10);
                const isHoje =
                    dataEvento.toDateString() === hojeStrLocal ||
                    eventoStrUTC === hojeStrUTC;

                const diffMs = agora.getTime() - dataEvento.getTime();
                const isUltimos7Dias =
                    isHoje || (diffMs >= -86400000 && diffMs <= limite7DiasMs);

                const isEsteMes =
                    dataEvento.getFullYear() === agora.getFullYear() &&
                    dataEvento.getMonth() === agora.getMonth();

                if (isHoje) {
                    emotionCountsByPeriod[emocao]["Hoje"] += 1;
                }
                if (isUltimos7Dias) {
                    emotionCountsByPeriod[emocao]["Últimos 7 dias"] += 1;
                }
                if (isEsteMes) {
                    emotionCountsByPeriod[emocao]["Este Mês"] += 1;
                }
            }
        }
    });

    const emotionData = Object.entries(emotionCounts).map(([name, value]) => ({
        name,
        label: name,
        value,
        porPeriodo: emotionCountsByPeriod[name] || {
            "Hoje": 0,
            "Últimos 7 dias": 0,
            "Este Mês": 0,
        },
    }));

    const behaviorData = Object.entries(behaviorCounts).map(([name, value]) => ({
        name,
        label: name,
        value,
    }));

    return {
        emotionData,
        behaviorData,
    };
};
